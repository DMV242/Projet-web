# Règles d'équipe (frontend)

Les règles communes au dépôt sont dans `../AGENTS.md`. `src/App.tsx` montre le modèle à suivre : hook généré + shadcn/ui.

## Terminer une tâche

`npm run check` passe (lint, test des règles, types, build). `npm run fix` corrige le formatage et les imports.

## Appels réseau

Chaque endpoint a son hook React Query dans `@/api/generated` : `useHealth()` pour `GET /health`. La réponse y est déjà validée par Zod et typée. Un endpoint absent se crée côté backend, puis `npm run api:generate`.

Exception temporaire : les écrans de la spec #67 attendent leur API avec les données fictives de `src/api/mocks/`. Rien d'autre ne s'y ajoute, et le dossier disparaît avec #79.

Chaque appel montre son chargement, dès que c'est possible :

- une action (envoyer, supprimer, se déconnecter) : `LoadingButton`, ou `Spinner` à la place de l'icône dans un menu ;
- une lecture (page, liste, carte) : des `Skeleton` qui ont la forme du contenu attendu.

## Validation

Un schéma Zod décrit toute donnée qui vient de l'extérieur : formulaire, URL, `localStorage`. Le type en découle avec `z.infer`. Les schémas des corps de requête sont déjà dans `@/api/generated/schemas` : réutilise-les pour les formulaires.

## Composants

- `src/components/ui/` : shadcn/ui, ajouté avec `npx shadcn add <nom>`. Ces fichiers suivent le style de shadcn et échappent au linter.
- `src/components/` : nos composants, un par fichier, au nom du composant. Ils assemblent ceux de `ui/`.

## Logique

Cherche d'abord la fonction dans `lodash-es` (`groupBy`, `sortBy`, `debounce`, `isEmpty`…). Pour enchaîner, `flow`. Le linter signale les méthodes natives courantes ; le reste de la bibliothèque, c'est à toi d'y penser.

Un faux positif est possible sur un objet qui n'est pas une collection, comme un `.find()` d'une bibliothèque. Dans ce cas seulement : `// biome-ignore lint/plugin: <raison>`.

## Modifier les règles

`biome.json` et `biome/*.grit`. Chaque règle a son test dans `biome/rules.test.ts`, qui vérifie aussi le conseil affiché.
