# Comptes et entreprises

Le vocabulaire des comptes : qui utilise l'application, au nom de quelle entreprise, et avec quels pouvoirs.

## Entreprises et rôles

**Entreprise** (`organization`) :
Une PME cliente. C'est la frontière que les données ne franchissent jamais.
_À éviter_ : tenant, société, organisation

**Membre** (`member`) :
Utilisateur d'une entreprise, limité aux droits qu'on lui a donnés.
_À éviter_ : employé, collaborateur

**Admin d'entreprise** (`org_admin`) :
Utilisateur qui administre les comptes et les documents de sa seule entreprise.
_À éviter_ : administrateur, admin (sans préciser lequel)

**Admin de plateforme** (`platform_admin`) :
Membre de l'équipe du projet, qui administre toutes les entreprises et n'appartient à aucune.
_À éviter_ : administrateur, super admin

**Droit** (`permission`) :
Ce qu'un membre peut faire, par exemple déposer des documents. À distinguer du partage.
_À éviter_ : permission, rôle

**Journal d'activité** (`activity_logs`) :
Qui a fait quoi, et quand, dans une entreprise. À distinguer des journaux d'appels IA, qui suivent les tokens et les coûts.
_À éviter_ : logs, historique

## Vie d'un compte

**Compte non validé** :
Compte dont l'adresse e-mail n'a pas encore été confirmée. Il ne permet pas de se connecter.
_À éviter_ : compte inactif, compte en attente

**Compte désactivé** :
Compte dont l'accès est coupé de façon réversible, sans perte de données.
_À éviter_ : compte supprimé, compte bloqué

**Compte supprimé** :
Compte définitivement anonymisé, dont les documents et les conversations sont effacés. Seules restent les traces à conserver, comme les factures, au nom de « Utilisateur supprimé ».
_À éviter_ : compte désactivé, compte archivé

## Documents

**Partage** (`share`) :
Accès donné à un collègue sur un document précis, en lecture ou en écriture.
_À éviter_ : droit, invitation

**Fiche d'un document** :
Ce qu'un admin voit d'un document sans pouvoir l'ouvrir : titre, propriétaire, date et taille.
_À éviter_ : document, métadonnées

## Assistant

**Conversation** :
Suite de questions posées à l'assistant par une seule personne, avec ses réponses. Personne d'autre ne la voit, même un admin d'entreprise.
_À éviter_ : chat (c'est la page), historique, discussion

**Source** :
Passage d'un document qui a servi à une réponse : le document, la page et l'extrait.
_À éviter_ : référence, citation, chunk
