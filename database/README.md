# Base de données

`schema.sql`, le script SQL de création de base demandé dans les livrables, est **généré** depuis les migrations de `backend/database/migrations`. Pour le changer, modifie une migration, puis régénère-le à la racine du dépôt, conteneurs démarrés :

```bash
docker compose exec backend php artisan migrate
docker compose exec -T mariadb sh -c 'mariadb-dump --no-data --skip-comments -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"' \
  | sed 's/ AUTO_INCREMENT=[0-9]*//' > database/schema.sql
```

Le fichier n'est pas encore commité : il le sera quand les tables des documents et des crédits existeront.

Une installation passe toujours par `php artisan migrate`, jamais par ce script.
