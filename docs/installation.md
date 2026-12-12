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

## Serveur de production (Debian 13, Apache 2, HTTPS)

À rédiger (rôle A) : installation des paquets, virtual host Apache, certificat Let's Encrypt, déploiement du backend et du build du frontend.
