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

## Services IA disponibles

Les services IA sont configurés dans `config/ai.php` et utilisent une API compatible OpenAI :

- `EmbeddingService::embed($text)` vectorise un texte et renvoie une liste de nombres flottants. Le service refuse les textes vides, les vecteurs mal formés et les dimensions différentes de `AI_EMBEDDING_DIMENSIONS`.
- `LlmService::generateRagAnswer($question, $chunks)` envoie la question et les passages au modèle. Chaque passage doit avoir `document_title` et `content`. La réponse contient le texte généré, le fournisseur, le modèle, les tokens utilisés et la latence.
- Les deux services signalent les erreurs fournisseur via `AiServiceException` : délai dépassé, quota/crédits épuisés, ou réponse invalide.

Ces services sont testés avec des réponses HTTP simulées ; les tests n'ont pas besoin de clés fournisseur. Ils fournissent les briques IA, mais ne constituent pas encore une route de chat ni le pipeline complet de recherche RAG.

## Commandes utiles

| Commande | Effet |
|----------|-------|
| `composer check` | Style, PHPStan et tests (base `assistant_doc_test`) |
| `php artisan test tests/Unit/Services` | Tests unitaires des services IA |
| `composer fix` | Corrige le style |
| `composer openapi` | Régénère `../openapi/openapi.json` après un changement de l'API |
| `composer agents` | Régénère `AGENTS.md`, `CLAUDE.md` et les skills depuis `.ai/guidelines/` |
| `php artisan migrate:fresh` | Recrée la base (efface les données) |
| `php artisan route:list` | Liste les routes de l'API |

`package.json` et `vite.config.js` servent uniquement aux vues Blade de Laravel (e-mails, pages d'erreur). L'interface utilisateur est dans `../frontend/`.
