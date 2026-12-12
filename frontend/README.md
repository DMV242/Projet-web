# Frontend (SPA React 19 + TypeScript)

Interface web de l'assistant documentaire : comptes, dépôt de documents, chat, crédits et factures, espace admin. Construite avec Vite 8.

## Prérequis

- Node.js 22.18+
- L'API backend lancée (voir `../backend/README.md`)

## Lancer en local

```bash
npm install
cp .env.example .env          # VITE_API_URL : URL de l'API
npm run dev                   # http://localhost:5173
```

## Commandes

| Commande | Effet |
|----------|-------|
| `npm run dev` | Serveur de développement avec rechargement à chaud |
| `npm run build` | Vérifie les types puis produit `dist/` pour la prod |
| `npm run preview` | Sert localement le build de `dist/` |
| `npm run check` | Tout vérifier : lint, test des règles, types, build |
| `npm run lint` | Vérifie le code et le formatage (Biome) |
| `npm run fix` | Corrige le formatage et les imports |
| `npm run api:generate` | Régénère le client API depuis `../openapi/openapi.json` |

## Configuration

`.env.example` liste les variables. Les variables `VITE_*` sont intégrées au JavaScript envoyé au navigateur : n'y mettez jamais de clé d'API ni de secret.
