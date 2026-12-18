# Backend (API Laravel 13)

API REST de l'assistant documentaire : comptes, documents, recherche vectorielle, appels IA, crédits et factures.

## Prérequis

- PHP ≥ 8.3 avec l'extension `pdo_mysql`
- Composer 2
- MariaDB ≥ 11.7 (type `VECTOR`), avec une base et un utilisateur dédiés

## Lancer en local

```bash
composer install
cp .env.example .env          # renseigner DB_* et AI_*
php artisan key:generate
php artisan migrate
php artisan serve             # http://localhost:8000
```

## Configuration

Toutes les variables sont décrites dans `.env.example`. Le fichier `.env` n'est jamais commité.

- `DB_*` : connexion MariaDB (pas de SQLite, même en local).
- `AI_LLM_*` / `AI_EMBEDDING_*` : fournisseurs IA, configurés séparément. Changer de fournisseur ne touche pas au code.

## Commandes utiles

| Commande | Effet |
|----------|-------|
| `composer check` | Style, PHPStan et tests (base `assistant_doc_test`) |
| `composer fix` | Corrige le style |
| `composer openapi` | Régénère `../openapi/openapi.json` après un changement de l'API |
| `composer agents` | Régénère `AGENTS.md`, `CLAUDE.md` et les skills depuis `.ai/guidelines/` |
| `php artisan migrate:fresh` | Recrée la base (efface les données) |
| `php artisan route:list` | Liste les routes de l'API |

`package.json` et `vite.config.js` servent uniquement aux vues Blade de Laravel (e-mails, pages d'erreur). L'interface utilisateur est dans `../frontend/`.
