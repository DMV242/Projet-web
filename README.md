# Assistant documentaire PME

> Projet Web et IA, EPITA 2A (trinôme, 15 h)
> Équipe : David MVOULA, Darius AKHBARI, Christina GAPY

Plateforme web où chaque utilisateur dépose ses documents (TXT, PDF texte, DOCX), pose des questions en langage naturel et obtient une réponse générée par une IA **à partir de ses seuls documents** (RAG), avec les sources affichées. Si les documents ne permettent pas de répondre, l'assistant le dit.

## Équipe et rôles

| Rôle | Membre | Périmètre |
|------|--------|-----------|
| **A · Web & comptes** | David MVOULA | Dépôt Git, HTTPS, comptes (inscription, validation e-mail, connexion, profil, mot de passe oublié), interface de chat, droits, quota/achat/factures côté interface, espace admin, test d'installation, guide utilisateur |
| **B · Documents & recherche** | Darius AKHBARI | Schéma SQL, extraction et découpage (TXT, PDF, DOCX), embeddings, stockage vectoriel, recherche top-K filtrée par propriétaire, API REST Bearer, corpus de démo |
| **C · IA & services** | Christina GAPY | Appels LLM, prompt RAG et sources, gestion des erreurs IA, traçage tokens et coûts, crédits, paiement simulé, factures PDF et XML, statistiques et journaux |

Relecture : tournante (chaque contribution est relue par un autre membre).

## Production

| | |
|---|---|
| Dépôt GitHub | https://github.com/DMV242/Projet-web |
| Prod (VPS de démo) | https://christina.gapy.13h37.io/ |
| Préprod | https://darius.akhbari.13h37.io/ |
| Responsable du déploiement | David MVOULA |
| Relais | Christina GAPY |

## Premier test commun

Objectif du jalon H0 → H1 (à valider ensemble) :

- [ ] Le site répond en **HTTPS** sur le VPS de prod (A)
- [ ] Une phrase fournie est transformée en **vecteur** par le modèle d'embeddings (B)
- [ ] Le **LLM répond** à une question sur cette phrase (C)
- [ ] Comptes de test **Alice** et **Bruno** prêts (A)

## Stack

| Couche | Choix |
|--------|-------|
| Infra (imposée) | Debian 13, Apache 2, PHP ≥ 8.3, MariaDB ≥ 11.7 (type `VECTOR`), HTTPS Let's Encrypt |
| Backend | Laravel 13 (PHP ≥ 8.3, Composer 2) |
| Frontend | React 19 + TypeScript 7, bundler Vite 8 (Node.js 22.18+), shadcn/ui, React Query, Zod, lodash |
| Contrat d'API | OpenAPI généré par Scramble depuis Laravel, client React généré par Orval |
| Qualité | Biome (frontend), Pint et PHPStan (backend) |
| Base de données | MariaDB, aussi en développement local (pas de SQLite : le type `VECTOR` est propre à MariaDB) |
| IA | Fournisseur configurable par `backend/.env` (LLM et embeddings séparés, variables `AI_*`) |
| CI | GitHub Actions, un pipeline pour le backend et un pour le frontend, à chaque PR et avant chaque déploiement |
| CD | Fusion sur `main` → préprod, puis production après validation ([détails](docs/installation.md#serveurs-debian-13-apache-2-https)) |

Deux `package.json` coexistent :

- `frontend/package.json` : la SPA React, c'est-à-dire l'interface utilisée par les utilisateurs.
- `backend/package.json` : le pipeline Vite + Tailwind fourni par Laravel pour ses vues Blade (pages d'e-mail, pages d'erreur). Il n'est pas nécessaire pour faire tourner l'API.

## Structure du dépôt

```
.
├── .github/workflows/  # Pipelines : backend, frontend et déploiement
├── backend/            # API Laravel 13
│   └── .env.example    # Variables du backend : base de données, IA, mail (modèle)
├── frontend/           # SPA React 19 + TypeScript (Vite)
│   └── .env.example    # Variables du frontend : URL de l'API (modèle)
├── openapi/            # Contrat d'API généré, partagé par le backend et le frontend
├── database/           # Base de données : créée par les migrations PHP du backend (voir database/README.md)
├── docs/               # Installation, guide utilisateur, architecture, RAG
├── deploy/             # Scripts de mise en place et de déploiement des serveurs
├── docker/
│   ├── backend/        # Dockerfile multi-stage (dev, prod) et script de démarrage
│   ├── frontend/       # Dockerfile multi-stage (dev, build, prod)
│   └── mariadb/        # Création de la base de test
├── .dockerignore       # Exclut secrets et dépendances du contexte de build
├── compose.yaml        # Environnement de dev : MariaDB + backend + frontend
├── AGENTS.md           # Règles pour les agents de code (CLAUDE.md y renvoie)
├── .gitignore          # Ignore tous les .env, quel que soit le dossier
└── README.md
```

## Configuration

Chaque application a son propre fichier d'environnement :

| Modèle à copier | Fichier à créer | Contenu |
|-----------------|-----------------|---------|
| `backend/.env.example` | `backend/.env` | Clé de l'application, connexion MariaDB, fournisseurs IA (`AI_LLM_*`, `AI_EMBEDDING_*`), mail |
| `frontend/.env.example` | `frontend/.env` | `VITE_API_URL`, l'URL de l'API Laravel |

Les fichiers `.env` contiennent les clés d'API : **ils ne doivent jamais être commités**. Le `.gitignore` racine les ignore dans tous les dossiers, seuls les `.env.example` sont suivis. Changer de fournisseur IA ne doit demander que de modifier les variables `AI_*`, jamais le code métier.

> Les variables du frontend (`VITE_*`) sont intégrées au JavaScript envoyé au navigateur : n'y mettez **jamais** de clé d'API.

## Démarrage avec Docker (recommandé)

Prérequis : Docker avec Docker Compose v2. Rien d'autre à installer : PHP, Composer, Node.js et MariaDB tournent dans des conteneurs.

```bash
docker compose up --build
```

Au premier lancement, le conteneur backend installe les dépendances PHP, crée `backend/.env` à partir du modèle, génère la clé de l'application et lance les migrations. Les dépendances npm du frontend sont installées dans l'image et réinstallées seulement si `package-lock.json` change.

| Service | Adresse | Rôle |
|---------|---------|------|
| `frontend` | http://localhost:5173 | SPA React (Vite, rechargement à chaud) |
| `backend` | http://localhost:8000 | API Laravel (`php artisan serve`) |
| `mariadb` | `localhost:3307` (utilisateur et mot de passe `assistant_doc`) | Base MariaDB 11.8, accessible depuis un client SQL de la machine |

Le code de `backend/` et `frontend/` est monté dans les conteneurs : une modification est prise en compte sans rebuild. Les clés d'API (`AI_*`) se renseignent toujours dans `backend/.env`. Les variables `DB_*` sont en revanche imposées par `compose.yaml`. Après une modification de `backend/.env`, relancez le backend : `docker compose restart backend`.

Pour créer les comptes de test, lancez `docker compose exec backend php artisan db:seed`. Relancer la commande ne crée pas de doublon. Leur mot de passe est `password` en développement :

| E-mail | Rôle | Entreprise |
|--------|------|------------|
| `alice@acme.test` | admin d'entreprise | Acme |
| `bruno@acme.test` | membre | Acme |
| `chloe@globex.test` | membre | Globex |
| `admin@nexora.test` | admin de plateforme | aucune |

En développement, aucun e-mail ne part : ils s'écrivent dans `backend/storage/logs/laravel.log`, avec leur lien de validation.

Commandes courantes :

```bash
docker compose up -d                              # lancer en arrière-plan
docker compose logs -f backend                    # suivre les journaux d'un service
docker compose exec backend php artisan migrate   # lancer une commande artisan
docker compose exec backend composer require ...  # ajouter un paquet PHP
docker compose exec frontend npm install ...      # ajouter un paquet npm
docker compose down                               # arrêter (les données sont conservées)
docker compose down -v                            # arrêter et effacer la base
```

> Si votre UID n'est pas 1000 (vérifier avec `id -u`), lancez avec `HOST_UID=$(id -u) HOST_GID=$(id -g) docker compose up --build` pour que les fichiers créés par le backend vous appartiennent.

Les deux Dockerfile sont multi-stage. Docker Compose utilise l'étape `dev`. L'étape `prod` produit des images autonomes, sans le code monté ni les outils de dev :

| Image | Étapes | Image `prod` |
|-------|--------|--------------|
| `docker/backend/Dockerfile` | `base` → `vendor` / `dev` → `prod` | Apache + PHP 8.4 (OPcache), dépendances sans les paquets de dev |
| `docker/frontend/Dockerfile` | `deps` → `dev` / `build` → `prod` | Apache qui sert le `dist/` compilé (environ 70 Mo) |

```bash
docker build -f docker/backend/Dockerfile --target prod -t assistant-doc-backend .
docker build -f docker/frontend/Dockerfile --target prod --build-arg VITE_API_URL=https://exemple.fr/api -t assistant-doc-frontend .
```

L'image backend de prod n'embarque aucun `.env` : passez `APP_KEY`, `DB_*` et `AI_*` comme variables d'environnement du conteneur (`docker run -e ...` ou `--env-file`).

La production officielle reste le VPS imposé, sans conteneurs (voir [`docs/installation.md`](docs/installation.md)). Les images `prod` servent à tester un build de production en local.

## Vérifier son code

La CI lance ces contrôles à chaque PR. Pour les lancer avant de pousser, conteneurs démarrés :

```bash
docker compose exec backend composer check               # style, PHPStan, tests et couverture
docker compose exec -u node frontend npm run check       # Biome, types, build
```

Chaque erreur de règle d'équipe indique quoi faire à la place. `composer fix` et `npm run fix` corrigent le formatage.

Chaque tâche livre ses tests dans la même PR. Au backend, il faut des tests unitaires (`tests/Unit`) et d'intégration (`tests/Feature`) : la CI refuse moins de 80 % de `app/` testé.

Les tests du backend utilisent une base dédiée, `assistant_doc_test` : votre base de développement n'est jamais touchée. Elle est créée toute seule sur une nouvelle installation. Si vous aviez déjà lancé le projet, créez-la une fois, sans perte de données :

```bash
docker compose up -d --build
docker compose exec mariadb sh /docker-entrypoint-initdb.d/create-test-database.sh
```

Après un changement de l'API, régénérez le contrat et le client React, puis commitez les deux :

```bash
docker compose exec backend composer openapi
docker compose exec -u node frontend npm run api:generate
```

| Règle | Frontend | Backend |
|-------|----------|---------|
| 300 lignes par fichier au plus | Biome | PHPStan |
| Pas de nombre magique | Biome | PHPStan |
| Un composant par fichier | Biome | |
| lodash plutôt que du code maison | Biome (méthodes natives courantes) | |
| Composants shadcn/ui | Biome | |
| Appels réseau par les hooks React Query générés | Biome | |
| Données validées par Zod | Réponses de l'API : automatique. Reste : relecture | |
| Pas de requête N+1 | | PHPStan et Laravel (hors production) |
| SOLID, YAGNI, KISS | Relecture | Relecture |

## Démarrage sans Docker

Prérequis : PHP ≥ 8.3 avec l'extension `pdo_mysql` activée, Composer 2, Node.js 22.18+, et un serveur MariaDB ≥ 11.7 avec une base vide.

**Backend** (API sur http://localhost:8000) :

```bash
cd backend
composer install
cp .env.example .env          # puis renseigner DB_* et AI_*
php artisan key:generate
php artisan migrate
php artisan serve
```

**Frontend** (SPA sur http://localhost:5173) :

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

L'installation complète sur le serveur (Debian 13, Apache 2, HTTPS) est décrite dans [`docs/installation.md`](docs/installation.md).

## Livrables

- [ ] Code source commenté
- [x] Script de création de base : migrations PHP Laravel (`backend/database/migrations/`), dump SQL possible via `mysqldump --no-data` (voir [`database/README.md`](database/README.md))
- [ ] Documentation d'installation (`docs/installation.md`)
- [ ] Guide utilisateur (`docs/guide-utilisateur.md`)
- [ ] Présentation de l'architecture et de la partie IA/RAG (`docs/`)
