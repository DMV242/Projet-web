# Documentation d'installation

## Développement local

Le plus simple est Docker : `docker compose up --build` à la racine du dépôt lance MariaDB, le backend et le frontend (voir la section « Démarrage avec Docker » du README). Sans Docker, suivre les étapes ci-dessous.

Prérequis :

- PHP ≥ 8.3 avec l'extension `pdo_mysql` (sur certaines distributions, décommenter `extension=pdo_mysql` dans `php.ini`)
- Composer 2
- Node.js 22.18+
- MariaDB ≥ 11.7, nécessaire pour le type `VECTOR`

### 1. Base de données

```sql
CREATE DATABASE assistant_doc CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'assistant_doc'@'localhost' IDENTIFIED BY 'mot_de_passe';
GRANT ALL PRIVILEGES ON assistant_doc.* TO 'assistant_doc'@'localhost';

-- Base des tests, en développement seulement
CREATE DATABASE assistant_doc_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON assistant_doc_test.* TO 'assistant_doc'@'localhost';
```

### 2. Backend

```bash
cd backend
composer install
cp .env.example .env          # renseigner DB_PASSWORD et les variables AI_*
php artisan key:generate
php artisan migrate
php artisan serve             # http://localhost:8000
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev                   # http://localhost:5173
```

## Serveurs (Debian 13, Apache 2, HTTPS)

| Serveur | Adresse | Déploiement |
|---------|---------|-------------|
| Préprod | https://darius.akhbari.13h37.io | automatique à chaque fusion sur `main` |
| Production | https://christina.gapy.13h37.io | après validation dans GitHub |

Apache sert le site React sur `/` et l'API Laravel sur `/api`. Prérequis, déjà en place sur les deux serveurs : Apache, PHP 8.4, MariaDB 11.8 et un certificat Let's Encrypt.

### Première mise en place

**1. Dans GitHub, par le propriétaire du dépôt.** Le script crée les environnements `preprod` et `production`, chacun avec sa clé SSH. Il affiche les deux clés publiques. Il faut `gh` (connecté) et `jq` :

```bash
bash deploy/setup-github.sh
```

**2. Sur chaque serveur, par un compte qui a `sudo`.** Utiliser la clé publique de ce serveur :

```bash
scp -r deploy utilisateur@domaine:/tmp/
ssh -t utilisateur@domaine
sudo bash /tmp/deploy/setup-server.sh domaine "ssh-ed25519 AAAA... github-preprod"
```

Le script crée l'utilisateur `deploy`, la base `assistant_doc`, le fichier `.env` avec ses secrets et le site Apache. On peut le relancer : il garde les secrets et les données.

> Le site remplace les pages servies depuis `/var/www/html`. Les fichiers restent sur le disque. Pour revenir en arrière : `sudo a2dissite assistant-doc && sudo a2ensite 000-default-le-ssl && sudo systemctl reload apache2`.

### Déployer

Fusionner une PR sur `main` suffit. Le pipeline [`deploy.yml`](../.github/workflows/deploy.yml) relance les contrôles, construit une archive unique, puis la met en ligne en préprod. Pour la production, ouvrir l'exécution dans l'onglet **Actions**, puis **Review deployments**.

Si la nouvelle version ne répond pas, le serveur remet la précédente en ligne tout seul.

**Migrations.** Elles s'exécutent avant la bascule et ne sont jamais annulées automatiquement. Une migration doit donc rester compatible avec la version encore en ligne : ajouter une colonne d'abord, supprimer l'ancienne dans une PR suivante.

### Revenir à une version précédente

Dans l'onglet **Actions**, ouvrir une ancienne exécution de **Deploy** et relancer son job `Deploy to preprod` ou `Deploy to production`. GitHub le permet pendant 30 jours.

### Modifier le `.env` d'un serveur

Par exemple pour ajouter les clés `AI_*` :

```bash
sudo -u deploy nano /var/www/assistant-doc/shared/.env
sudo -u deploy sh -c 'cd /var/www/assistant-doc/current/backend && php artisan optimize'
```

### Envoyer de vrais e-mails

Les e-mails partent par un compte Gmail créé pour le projet, jamais un compte personnel : son mot de passe d'application donne accès à toute la boîte. Sans cette configuration, ils restent dans `laravel.log` et personne ne peut valider son compte.

1. Sur le compte Gmail, activer la validation en deux étapes, puis créer un [mot de passe d'application](https://myaccount.google.com/apppasswords) par serveur.
2. Dans le `.env` de chaque serveur (voir ci-dessus), jamais dans le dépôt, ajouter ces lignes. Le mot de passe s'écrit sans espaces :

```ini
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=compte-du-projet@gmail.com
MAIL_PASSWORD=...
MAIL_FROM_ADDRESS=compte-du-projet@gmail.com
MAIL_FROM_NAME=Nexora
```

Gmail limite l'envoi à environ 500 e-mails par jour.

Les liens des e-mails ouvrent `APP_URL`, l'adresse du site.

Pour vérifier l'envoi, s'inscrire sur le site avec une adresse extérieure à l'équipe.

### Créer les comptes de démonstration

Ajouter `DEMO_PASSWORD` et `DEMO_PLATFORM_ADMIN_PASSWORD` au `.env` du serveur (voir ci-dessus), puis :

```bash
sudo -u deploy sh -c 'cd /var/www/assistant-doc/current/backend && php artisan db:seed --force'
```

Sans ces deux mots de passe, la commande refuse de s'exécuter en production.

### Où trouver quoi

| Chemin | Contenu |
|--------|---------|
| `/var/www/assistant-doc/current` | version en ligne |
| `/var/www/assistant-doc/releases` | les 5 dernières versions |
| `/var/www/assistant-doc/shared` | `.env`, fichiers déposés et journaux, gardés d'une version à l'autre |
| `/var/www/assistant-doc/shared/storage/logs/laravel.log` | erreurs de l'API |
| `/var/log/apache2/assistant-doc-error.log` | erreurs d'Apache |
