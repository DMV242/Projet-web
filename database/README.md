# Base de données

La base est créée **en classes PHP**, par les migrations Laravel du backend : le schéma est décrit dans `backend/database/migrations/`, appliqué avec `php artisan migrate`. Un `schema.sql` figé serait en contradiction avec la stack choisie (migrations versionnées, `migrate:fresh` en local, base de tests dédiée) et perdrait la gestion du type `VECTOR` de MariaDB.

`schema.sql`, le script SQL de création de base demandé dans les livrables, est **généré** depuis ces migrations. Pour le changer, modifie une migration, puis régénère-le à la racine du dépôt, conteneurs démarrés :

```bash
docker compose exec -T mariadb sh -c 'mariadb-dump --no-data --skip-comments -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"' \
  | sed 's/ AUTO_INCREMENT=[0-9]*//' > database/schema.sql
```

Le fichier n'est pas encore commité : il le sera maintenant que les tables des documents et des crédits existent.

Une installation passe toujours par `php artisan migrate`, jamais par ce script.

## Recréer la base

```bash
cd backend
php artisan migrate        # applique les migrations manquantes
php artisan migrate:fresh  # recrée la base de zéro (efface les données)
```

## Tables

Écrites par Darius (B) et Christina (C), les tables comptes viennent de David (A) :

| Table | Rôle | Migration |
|-------|------|-----------|
| `organizations` | Entreprises (tenants), solde de crédits | `2026_12_14_100000` |
| `users` | Comptes, rôles, MFA | `0001_01_01_000000` + `2026_12_14_100001` |
| `user_permissions` | Droits accordés un à un aux membres | `2026_12_14_100004` |
| `activity_logs` | Journal des actions sensibles | `2026_12_14_100005` |
| `documents` | Fichiers déposés + métadonnées + corbeille | `2026_12_15_100000` |
| `document_shares` | Partages en lecture/écriture entre collègues | `2026_12_15_100001` |
| `document_chunks` | Extraits du texte + embeddings `VECTOR(n)` + FULLTEXT | `2026_12_15_100002` |
| `conversations` | Discussions avec l'assistant | `2026_12_15_100003` |
| `messages` | Questions et réponses | `2026_12_15_100004` |
| `message_sources` | Passages utilisés par chaque réponse (sources) | `2026_12_15_100004` |
| `ai_calls` | Journal des appels IA : tokens, coûts, erreurs | `2026_12_15_100005` |
| `credit_packs` | Catalogue des packs et abonnements | `2026_12_15_100006` |
| `purchases` | Achats et numéros de facture | `2026_12_15_100006` |

`AI_EMBEDDING_DIMENSIONS` (dans `backend/.env`) fixe la largeur `n` de la colonne
`VECTOR(n)` de `document_chunks` : elle doit correspondre au modèle d'embeddings choisi.
