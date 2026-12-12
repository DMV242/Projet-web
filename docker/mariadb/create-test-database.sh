#!/bin/sh
# Create the database used by the backend tests.
# Runs by itself on a new volume. Safe to run again on an existing one:
# docker compose exec mariadb sh /docker-entrypoint-initdb.d/create-test-database.sh

mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" <<SQL
CREATE DATABASE IF NOT EXISTS assistant_doc_test;
GRANT ALL PRIVILEGES ON assistant_doc_test.* TO '$MARIADB_USER'@'%';
SQL
