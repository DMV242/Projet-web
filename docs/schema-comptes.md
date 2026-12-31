# Schéma de base de données : entreprises, comptes et droits

> **Statut : codé.** Les comptes sont en place (`organizations`, `users`, `invitations`, `user_permissions`, `activity_logs`) et les lots 1 à 4, documents et partage compris, sont dans `backend/database/migrations/` ; `document_shares` (lot 4) et `documents` sont créés par Darius (B).
> Auteur : David (A). Les points qui concernent Darius et Christina sont dans [Ce que cela change pour vous](#ce-que-cela-change-pour-vous).

Le vocabulaire est dans [`GLOSSARY.md`](../GLOSSARY.md). Les règles fonctionnelles et l'ordre de réalisation sont dans la spec [#3](https://github.com/DMV242/Projet-web/issues/3).

## En bref

- L'application devient **multi-tenant** : plusieurs entreprises l'utilisent, et aucune ne voit les données d'une autre.
- Un utilisateur appartient à **une seule** entreprise.
- Un document est **privé** : seul son propriétaire peut le lire, sauf s'il le partage explicitement avec un collègue.
- L'administrateur d'une entreprise règle les droits de chaque membre. Il peut supprimer un document, mais pas lire un document privé.
- Un partage est en lecture ou en écriture. Une suppression passe toujours par une **corbeille**, comme sur Notion.
- Un **journal d'activité** garde la trace des actions sensibles. L'`org_admin` le consulte et peut en ouvrir l'accès à un membre.
- La **MFA** (bonus) est facultative, sauf si l'entreprise l'impose.

## Diagramme

Les colonnes `created_at` et `updated_at` ne sont pas représentées. Les tables `documents` et `document_shares` n'existent pas encore. `documents` appartient à Darius : seules les colonnes utiles ici sont indiquées.

```mermaid
erDiagram
    organizations |o--o{ users : "regroupe"
    organizations ||--o{ invitations : "émet"
    users ||--o{ invitations : "envoie"
    users ||--o{ user_permissions : "reçoit"
    users ||--o{ personal_access_tokens : "possède"
    organizations ||--o{ documents : "contient"
    users ||--o{ documents : "dépose"
    documents ||--o{ document_shares : "est partagé par"
    users ||--o{ document_shares : "bénéficie de"
    organizations ||--o{ activity_logs : "conserve"
    users ||--o{ activity_logs : "déclenche"

    organizations {
        bigint id PK
        varchar name
        boolean is_active
        boolean require_two_factor
        int credit_balance
    }
    users {
        bigint id PK
        bigint organization_id FK
        varchar name
        varchar email UK
        timestamp email_verified_at
        varchar password
        varchar role
        int monthly_usage_cap
        boolean is_active
        text two_factor_secret
        text two_factor_recovery_codes
        timestamp two_factor_confirmed_at
        timestamp deleted_at
    }
    invitations {
        bigint id PK
        bigint organization_id FK
        bigint invited_by FK
        varchar email
        varchar role
        varchar token_hash UK
        timestamp expires_at
        timestamp accepted_at
    }
    user_permissions {
        bigint user_id PK, FK
        varchar permission PK
        bigint granted_by FK
    }
    personal_access_tokens {
        bigint id
        varchar tokenable_id
        varchar token UK
        timestamp expires_at
    }
    documents {
        bigint id PK
        bigint organization_id FK
        bigint user_id FK
        timestamp deleted_at
        bigint deleted_by FK
    }
    document_shares {
        bigint document_id PK, FK
        bigint user_id PK, FK
        varchar permission
        bigint granted_by FK
    }
    activity_logs {
        bigint id PK
        bigint organization_id FK
        bigint user_id FK
        varchar action
        varchar subject_type
        bigint subject_id
        varbinary ip_address
        json details
        timestamp created_at
    }
```

## Tables

### `organizations`

| Colonne | Type | Contraintes | Rôle |
|---------|------|-------------|------|
| `id` | bigint | PK | |
| `name` | varchar(255) | non nul | Nom de l'entreprise |
| `is_active` | boolean | vrai par défaut | À faux, plus aucun membre ne peut se connecter |
| `require_two_factor` | boolean | faux par défaut | À vrai, la MFA est obligatoire pour tous les membres |
| `credit_balance` | integer | 0 par défaut | Solde de crédits de l'entreprise |
| `created_at`, `updated_at` | timestamp | | |

### `users` (fournie par Laravel, complétée)

`id`, `name`, `email` (unique), `email_verified_at`, `password`, `remember_token` et les dates viennent de Laravel. S'y ajoutent :

| Colonne | Type | Contraintes | Rôle |
|---------|------|-------------|------|
| `organization_id` | bigint | FK, nullable, indexée | Vide **uniquement** pour un `platform_admin` |
| `role` | enum | `member` par défaut | `member`, `org_admin` ou `platform_admin` |
| `monthly_usage_cap` | integer | nullable | Plafond de consommation du membre. Aucun code ne l'utilise encore |
| `is_active` | boolean | vrai par défaut | À faux, connexion refusée (403) et tokens existants bloqués |
| `two_factor_secret` | text | nullable, **chiffré** | Clé partagée avec l'application d'authentification |
| `two_factor_recovery_codes` | text | nullable, **chiffré** | Codes de secours à usage unique |
| `two_factor_confirmed_at` | timestamp | nullable | Vide tant que la MFA n'est pas activée |
| `deleted_at` | timestamp | nullable | Rempli quand le compte est supprimé : la ligne est alors anonymisée |

La base refuse un `member` ou un `org_admin` sans entreprise, et un `platform_admin` qui en a une : `CHECK ((role = 'platform_admin') = (organization_id IS NULL))`.

L'e-mail est unique sur toute la plateforme. Une personne qui a déjà un compte ne peut donc pas rejoindre une deuxième entreprise avec la même adresse.

### `invitations`

| Colonne | Type | Contraintes | Rôle |
|---------|------|-------------|------|
| `id` | bigint | PK | |
| `organization_id` | bigint | FK | Entreprise à rejoindre |
| `invited_by` | bigint | FK vers `users` | Auteur de l'invitation |
| `email` | varchar(190) | indexée avec `organization_id` | Adresse invitée |
| `role` | enum | `member` par défaut | `member` ou `org_admin`, jamais `platform_admin` |
| `token_hash` | char(64) | unique | Empreinte du token envoyé par e-mail, jamais le token lui-même |
| `expires_at` | datetime | non nul | 7 jours après l'envoi |
| `accepted_at` | timestamp | nullable | Vide tant que l'invitation est en attente |
| `created_at`, `updated_at` | timestamp | | |

### `user_permissions`

| Colonne | Type | Contraintes | Rôle |
|---------|------|-------------|------|
| `user_id` | bigint | PK avec `permission`, FK | Membre concerné |
| `permission` | varchar(100) | PK avec `user_id` | Voir la liste ci-dessous |
| `granted_by` | bigint | FK vers `users`, nullable | Vide pour les droits donnés par défaut |
| `created_at` | timestamp | | |

La liste des droits est fixée dans le code :

| Droit | Permet de | Donné par défaut |
|-------|-----------|:---:|
| `documents.read` | Consulter et interroger ses documents et ceux partagés avec soi | oui |
| `documents.write` | Déposer, remplacer, supprimer et partager ses documents ; agir sur ceux partagés avec soi en `write` | oui |
| `members.read` | Voir la liste des membres | non |
| `members.write` | Inviter, désactiver et supprimer des membres, sauf les admins | non |
| `billing.read` | Voir les crédits et les factures | non |
| `billing.write` | Acheter des crédits | non |
| `logs.read` | Consulter le journal d'activité de l'entreprise | non |

Un `org_admin` a tous ces droits d'office, sans ligne dans la table. Lui seul peut modifier les rôles et les droits : sinon, un membre ayant `members.write` pourrait se donner tous les autres.

### `document_shares` (à créer)

| Colonne | Type | Contraintes | Rôle |
|---------|------|-------------|------|
| `document_id` | bigint | PK avec `user_id`, FK | Document partagé |
| `user_id` | bigint | PK avec `document_id`, FK | Bénéficiaire, **de la même entreprise** |
| `permission` | varchar(255) | `read` par défaut | `read` ou `write`, voir [Règles d'accès](#règles-daccès) |
| `granted_by` | bigint | FK vers `users` | Auteur du partage |
| `created_at` | timestamp | | |

La base ne peut pas garantir seule que le bénéficiaire est de la même entreprise : c'est le code qui le vérifie, avec un test dédié.

### `activity_logs`

| Colonne | Type | Contraintes | Rôle |
|---------|------|-------------|------|
| `id` | bigint | PK | |
| `organization_id` | bigint | FK, nullable, indexée avec `created_at` | Entreprise concernée. Vide pour les connexions d'un `platform_admin` |
| `user_id` | bigint | FK vers `users` | Auteur de l'action |
| `action` | varchar(100) | non nul | Ex. `logged_in`, `role_changed` (voir `App\Enums\ActivityAction`) |
| `subject_type`, `subject_id` | varchar(100), bigint | nullable | Élément visé : un document, un membre, etc. |
| `ip_address` | varbinary(16) | nullable | Adresse IP de l'auteur, en IPv4 ou IPv6 |
| `details` | json | nullable | Codes avant et après un changement de rôle ou de droits |
| `created_at` | timestamp | non nul | Pas de `updated_at` : une ligne n'est jamais modifiée |

Actions à enregistrer, chacune par le responsable du module :

- **Accès** : connexion, mot de passe refusé pour un compte existant, déconnexion, changement de mot de passe ou d'adresse, MFA activée, désactivée ou réinitialisée.
- **Membres** : création d'un compte, invitation, arrivée, désactivation, réactivation, suppression, changement de rôle ou de droits.
- **Documents** : dépôt, remplacement, corbeille, restauration, suppression définitive, partage et retrait.
- **Entreprise** : nouveau nom, MFA imposée ou non, désactivation, réactivation, achat de crédits.
- **IA** : requête envoyée, sans la question.

Le journal stocke des identifiants, **jamais** de nom, d'e-mail, de mot de passe, de token, de contenu de document, ni de question posée à l'IA. Sinon, il donnerait accès à ce que l'`org_admin` n'a pas le droit de lire. Les noms affichés sont lus au moment de la consultation.

### Tables fournies, sans modification

- `personal_access_tokens` (Sanctum) : tokens Bearer de l'API, stockés hachés, valables 7 jours.
- `password_reset_tokens` (Laravel) : mot de passe oublié.

## Règles d'accès

**Lire ou interroger un document** : il faut être de la même entreprise **et** avoir `documents.read` **et** être propriétaire du document ou bénéficiaire d'un partage. L'`org_admin` et le `platform_admin` ne font pas exception. L'`org_admin` voit seulement la fiche de chaque document de son entreprise : nom, propriétaire, date et taille. Le `platform_admin` voit la fiche des documents de toutes les entreprises et peut les supprimer, sans lire leur contenu.

**Modifier ou supprimer un document** : ce qui est réversible est ouvert au partage en `write`, ce qui est définitif ne l'est pas.

| Action | Partage `read` | Partage `write` | Propriétaire | `org_admin` |
|--------|:---:|:---:|:---:|:---:|
| Voir le nom, le propriétaire, la date et la taille | oui | oui | oui | oui |
| Lire et interroger avec l'IA | oui | oui | oui | non, sauf partage |
| Remplacer le fichier | non | oui | oui | non, sauf partage `write` |
| Mettre à la corbeille, restaurer | non | oui | oui | oui |
| Supprimer définitivement | non | non | oui | oui |
| Partager avec d'autres | non | non | oui | non |

Un document reste 30 jours dans la corbeille, puis il est supprimé définitivement. Dès sa mise à la corbeille, l'IA ne s'en sert plus.

Il n'y a pas d'historique de versions. Remplacer un fichier met l'ancien à la corbeille ; le nouveau garde le même propriétaire et les mêmes partages.

Un partage ne dépasse jamais les droits du membre : sans `documents.write`, un partage en `write` ne donne que la lecture.

Exemple : Alice et Bruno travaillent chez Acme, Chloé chez Globex.

| Situation | Bruno | Chloé |
|-----------|-------|-------|
| Alice dépose un contrat | ne le voit pas | ne le voit pas |
| Alice le partage avec Bruno | le lit, et l'IA peut s'en servir pour lui répondre | ne le voit pas |
| Alice essaie de le partager avec Chloé | | refusé |

**Consulter le journal** : l'`org_admin` et les membres à qui il a donné `logs.read`, pour leur entreprise uniquement. Le `platform_admin` n'y a pas accès. Personne ne peut modifier ou effacer une ligne depuis l'application. Les lignes de plus d'un an sont effacées automatiquement, car elles contiennent des données personnelles.

Le journal affiche le nom des documents, même privés : donner `logs.read` à un membre lui permet donc de voir ces noms.

**Créer un compte** : l'inscription crée l'entreprise et son premier `org_admin`. Les collègues arrivent ensuite par invitation. Un compte dont l'adresse n'est pas validée ne peut pas se connecter ; celui créé par invitation est validé d'office.

**Utiliser la MFA** : un code à 6 chiffres est généré par une application (TOTP, type Google Authenticator).

- Si l'entreprise l'impose, un membre qui ne l'a pas configurée se connecte uniquement pour le faire, et ne peut plus la désactiver.
- Sinon, chacun l'active s'il le souhaite.
- Si un membre perd son téléphone et ses codes de secours, l'`org_admin` peut réinitialiser sa MFA.

**Désactiver** un compte ou une entreprise est réversible et ne perd aucune donnée. L'accès est coupé tout de suite, même avec un token valable.

**Supprimer** un compte est définitif. La ligne `users` est anonymisée et `deleted_at` est rempli. L'adresse e-mail redevient utilisable. Les factures et le journal restent rattachés à « Utilisateur supprimé ».

**Dernier admin** : une entreprise garde un `org_admin` actif. S'il est le seul compte de l'entreprise, le `platform_admin` peut le supprimer, ce qui désactive l'entreprise. Sans admin actif, elle ne peut pas être réactivée.

## Choix et alternatives

| Choix | Alternative écartée | Raison |
|-------|---------------------|--------|
| Une base, colonne `organization_id` | Une base par entreprise | Isole mieux, mais multiplie migrations et sauvegardes. En contrepartie, un filtre oublié crée une fuite : il faut des tests d'isolation. |
| Une entreprise par utilisateur | Plusieurs, comme sur Slack | Demande une table pivot et une entreprise active à chaque requête |
| Liste fixe de droits par membre | Rôles personnalisés par entreprise | Plus souple, mais demande plus de tables et d'écrans |
| MFA par application (TOTP) | Code par e-mail ou SMS | L'e-mail ne protège pas si la boîte est piratée, le SMS est payant |
| Suppression via une corbeille | Suppression immédiate | Plus simple, mais un collègue ayant un partage en `write` pourrait détruire un document par erreur |
| Corbeille seule | Historique de versions, comme sur Notion | Demande une table de plus et un écran, pour un besoin rare |
| Secret MFA chiffré | Secret haché, comme le mot de passe | Le serveur doit relire le secret pour calculer le code attendu. Si `APP_KEY` est perdue, les MFA sont à reconfigurer. |

## Ce que cela change pour vous

### Darius (documents et recherche)

- `documents` a besoin de `organization_id` et de `user_id` (le propriétaire), ainsi que de `deleted_at` et de `deleted_by` pour la corbeille (*soft delete* de Laravel).
- La recherche top-K doit filtrer avec la règle d'accès ci-dessus, partages compris. Une requête SQL vectorielle écrite à la main ne profite pas des filtres automatiques d'Eloquent : le filtre doit y figurer explicitement.
- L'`org_admin` a besoin d'une liste de tous les documents de l'entreprise, limitée au nom, au propriétaire, à la date et à la taille : il doit repérer un document pour le supprimer, sans pouvoir le lire.
- La recherche doit ignorer les documents à la corbeille. La suppression définitive efface aussi le fichier, les extraits et leurs vecteurs.

À décider : veux-tu répéter `organization_id` et `user_id` dans la table des extraits (chunks), pour filtrer sans jointure ?

### Christina (IA, crédits et factures)

- Les journaux d'appels IA ont besoin de `organization_id` et de `user_id`, pour des statistiques par entreprise et par personne.
- Ces journaux restent séparés d'`activity_logs`. Un achat de crédits ajoute une ligne dans `activity_logs`.

À confirmer, les colonnes existent déjà :

1. Les crédits sont rattachés à l'entreprise (`organizations.credit_balance`), avec achat réservé à `billing.write`. Les factures le seraient aussi.
2. Un membre peut avoir un plafond de consommation (`users.monthly_usage_cap`).
