# syntax=docker/dockerfile:1
# Laravel backend image. Build context: repo root.
# Targets: dev (compose) and prod (Apache).

# ---- base: PHP runtime shared by all stages ----
# PHP 8.4 matches Debian 13 on the prod VPS.
FROM php:8.4-apache AS base

# PHP extensions for MariaDB, Laravel and Composer.
COPY --from=mlocati/php-extension-installer:2 /usr/bin/install-php-extensions /usr/local/bin/
RUN install-php-extensions pdo_mysql intl zip

# Composer binary, reused by later stages.
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

# ---- vendor: install prod dependencies ----
FROM base AS vendor
WORKDIR /app

# Copy manifests first to cache the install layer.
COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-interaction

# Add the app, then build an optimized autoloader.
COPY backend/ ./
RUN composer dump-autoload --optimize --no-dev --no-interaction

# ---- dev: used by compose, code is bind-mounted ----
FROM base AS dev

# Tools Composer needs to fetch packages.
RUN apt-get update \
    && apt-get install -y --no-install-recommends git unzip \
    && rm -rf /var/lib/apt/lists/*

# Measures test coverage.
RUN install-php-extensions pcov

# Writable Composer cache for the non-root user.
ENV COMPOSER_HOME=/tmp/composer

# Installs deps, sets the app key and migrates on start.
COPY docker/backend/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

WORKDIR /app
EXPOSE 8000
ENTRYPOINT ["entrypoint.sh"]
# --no-reload keeps the container's DB_* vars.
# Without it, artisan serve drops them and uses .env.
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000", "--no-reload"]

# ---- prod: Apache serving the app ----
FROM base AS prod

# Bytecode cache for production.
RUN install-php-extensions opcache \
    && mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

# Serve Laravel's public/ folder, with URL rewriting.
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && a2enmod rewrite

# App and vendor from the vendor stage.
COPY --from=vendor --chown=www-data:www-data /app /var/www/html

EXPOSE 80
