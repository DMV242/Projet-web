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
| Dépôt GitHub | https://github.com/Darius2048/Projet-web |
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
| Frontend | React 19 + TypeScript 7, bundler Vite 8 (Node.js 20.19+ ou 22.12+) |
| Base de données | MariaDB, aussi en développement local (pas de SQLite : le type `VECTOR` est propre à MariaDB) |
| IA | Fournisseur configurable par `backend/.env` (LLM et embeddings séparés, variables `AI_*`) |
| CI/CD | GitHub Actions, un pipeline pour le backend et un pour le frontend (**à mettre en place**) |

Deux `package.json` coexistent :

- `frontend/package.json` : la SPA React, c'est-à-dire l'interface utilisée par les utilisateurs.
- `backend/package.json` : le pipeline Vite + Tailwind fourni par Laravel pour ses vues Blade (pages d'e-mail, pages d'erreur). Il n'est pas nécessaire pour faire tourner l'API.

## Structure du dépôt

```
.
├── backend/            # API Laravel 13
│   └── .env.example    # Variables du backend : base de données, IA, mail (modèle)
├── frontend/           # SPA React 19 + TypeScript (Vite)
│   └── .env.example    # Variables du frontend : URL de l'API (modèle)
├── database/           # Script SQL de création de base (livrable)
├── docs/               # Installation, guide utilisateur, architecture, RAG
├── docker/
│   ├── backend/        # Dockerfile multi-stage (dev, prod) et script de démarrage
│   └── frontend/       # Dockerfile multi-stage (dev, build, prod)
├── .dockerignore       # Exclut secrets et dépendances du contexte de build
├── compose.yaml        # Environnement de dev : MariaDB + backend + frontend
├── .gitignore          # Ignore tous les .env, quel que soit le dossier
└── README.md
```

Le dossier `.github/workflows/` (CI/CD) sera ajouté avec les pipelines.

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

## Démarrage sans Docker

Prérequis : PHP ≥ 8.3 avec l'extension `pdo_mysql` activée, Composer 2, Node.js 20.19+ ou 22.12+, et un serveur MariaDB ≥ 11.7 avec une base vide.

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
- [ ] Script SQL de création de base (`database/`)
- [ ] Documentation d'installation (`docs/installation.md`)
- [ ] Guide utilisateur (`docs/guide-utilisateur.md`)
- [ ] Présentation de l'architecture et de la partie IA/RAG (`docs/`)
