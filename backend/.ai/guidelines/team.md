# Règles d'équipe (backend)

Les règles communes au dépôt sont dans `../AGENTS.md`.

## Terminer une tâche

1. `docker compose exec backend composer check` passe. `composer fix` corrige le style.
2. Si une route, une Form Request ou une API Resource a changé : `docker compose exec backend composer openapi`, puis `docker compose exec -u node frontend npm run api:generate`. Les fichiers générés vont dans le même commit.

Une erreur PHPStan porte sa correction sur la ligne `💡`. Corrige le code, garde `phpstan.neon` sans exception ni baseline.

## Tests

Chaque tâche livre ses tests dans la même PR :

- **Unitaires** (`tests/Unit`) : la logique métier des Actions et Services, cas limites compris.
- **Intégration** (`tests/Feature`) : chaque route ajoutée ou modifiée, par une vraie requête HTTP et la vraie base. Couvre le succès, les erreurs du contrat et, pour une ressource d'entreprise, l'accès refusé depuis une autre entreprise.

`composer check` et la CI refusent moins de 80 % de `app/` testé. Ce seuil ne voit que les lignes exécutées : à toi de vérifier le résultat attendu dans chaque test.

## Où va le code

- Contrôleur : reçoit, délègue, répond. La validation vit dans une Form Request, la logique métier dans une Action ou un Service, le JSON dans une API Resource.
- L'API est sous `/api`, sans numéro de version, et répond toujours en JSON.
- Type les réponses (API Resource, ou `JsonResponse` avec un tableau littéral) : Scramble en déduit `openapi/openapi.json`, puis le frontend en déduit ses types.

## Requêtes N+1

Deux garde-fous existent : PHPStan voit `Model::find()` ou `DB::table()` dans une boucle, et Laravel lève une erreur quand une relation est chargée à la demande. Ce qu'ils ne voient pas reste à ta charge :

- Laravel ne détecte le problème qu'à partir de **deux modèles** chargés ensemble : teste chaque endpoint de liste avec au moins deux lignes et leurs relations.
- `$user->documents()->get()` dans une boucle échappe aux deux : charge la relation avant, avec `with()` ou `load()`.

## Base de données

MariaDB partout, tests compris, à cause du type `VECTOR`. Les tests utilisent `assistant_doc_test`. `RefreshDatabase` est donc sans risque pour la base de développement.

- **Schéma** : les migrations sont la seule source. `database/schema.sql` est généré : change une migration, puis régénère-le (voir `../database/README.md`).
- **Tables fournies** : celles de Laravel et de Sanctum gardent leur migration d'origine. Une colonne en plus passe par une nouvelle migration.
- **Recherche vectorielle** : la requête passe par `documents` pour appliquer la règle « Lire ou interroger un document » de `../docs/schema-comptes.md`, partages et corbeille compris.
- **Index vectoriel** : déclare dans l'index la même distance que dans la requête. Sinon, MariaDB ignore l'index et parcourt toute la table.

## Modifier ce fichier

`AGENTS.md`, `CLAUDE.md` et les skills du backend sont générés par Laravel Boost. La source de cette section est `.ai/guidelines/team.md` ; lance `docker compose exec backend composer agents` après l'avoir modifiée.
