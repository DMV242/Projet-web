# Assistant documentaire PME

Application multi-entreprise : chacun dépose ses documents et interroge une IA qui répond à partir d'eux seuls (RAG).

- `backend/` : API Laravel. Lis `backend/AGENTS.md` avant d'y toucher.
- `frontend/` : SPA React. Lis `frontend/AGENTS.md` avant d'y toucher.
- `openapi/openapi.json` : contrat entre les deux, **généré** depuis le code du backend.

Pour une tâche qui touche aux entreprises, aux droits ou aux documents, lis `docs/schema-comptes.md` : qui peut voir et faire quoi.

Les commandes tournent dans Docker (`docker compose up -d`), avec PHP, Node et MariaDB aux bonnes versions.

## Contrat d'API

Le flux va dans un seul sens : code Laravel → `openapi/openapi.json` → `frontend/src/api/generated/`. Pour changer un type côté frontend, change la réponse côté Laravel, puis régénère :

```bash
docker compose exec backend composer openapi
docker compose exec -u node frontend npm run api:generate
```

## Règles de code

Les linters portent les règles vérifiables et affichent la correction à faire. Applique-la dans le code ; leur configuration ne change qu'avec l'accord de l'équipe.

Restent à ton jugement :

- **SOLID** : un fichier a une seule raison de changer.
- **YAGNI** : code le besoin du ticket. Une abstraction attend son deuxième usage réel.
- **KISS** : la bibliothèque déjà installée d'abord, le code maison ensuite.

## Langue

- Français : documentation et textes de l'interface.
- Anglais : code, commentaires (phrases courtes), messages des linters et commits (`feat(backend): ...`).

## Terminé quand

La tâche est livrée avec ses tests, dans la même PR. Au backend : unitaires et intégration (voir `backend/AGENTS.md`).

`docker compose exec backend composer check` passe si `backend/` a changé, `docker compose exec -u node frontend npm run check` si `frontend/` a changé.
