#!/usr/bin/env bash
# Prepares a Debian 13 server for automatic deployment. Run once, as root.
# Safe to run again: existing secrets and data are kept.
#
#   sudo bash setup-server.sh <domain> "<public key>"
set -euo pipefail

if [ "$(id -u)" -ne 0 ] || [ $# -ne 2 ]; then
    echo "Usage: sudo bash $0 <domain> \"<public key>\"" >&2
    exit 1
fi

domain=$1
public_key=$2
app=/var/www/assistant-doc
here=$(cd "$(dirname "$0")" && pwd)

if [ ! -f "/etc/letsencrypt/live/$domain/fullchain.pem" ]; then
    echo "No certificate for $domain. Create it first: certbot --apache -d $domain" >&2
    exit 1
fi
if ! ssh-keygen -lf /dev/stdin <<<"$public_key" >/dev/null 2>&1; then
    echo "The second argument is not a public key. Copy the line printed by setup-github.sh." >&2
    exit 1
fi

echo "==> PHP extension"
apt-get update -qq
apt-get install -y -qq php8.4-intl

echo "==> User deploy"
id deploy >/dev/null 2>&1 || useradd --create-home --shell /bin/bash deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
# "restrict" blocks tunnels and terminals.
install -m 600 -o deploy -g deploy <(echo "restrict $public_key") /home/deploy/.ssh/authorized_keys
# The only root command deploy can run.
install -m 440 <(echo 'deploy ALL=(root) NOPASSWD: /usr/bin/systemctl reload apache2') /etc/sudoers.d/assistant-doc
visudo -cf /etc/sudoers.d/assistant-doc >/dev/null

echo "==> Folders"
# Group www-data is inherited, other users have no access.
install -d -m 2750 -o deploy -g www-data "$app" "$app/releases" "$app/shared"
for dir in storage storage/app storage/app/private storage/app/public storage/framework \
    storage/framework/cache storage/framework/cache/data storage/framework/sessions \
    storage/framework/views storage/logs; do
    install -d -m 2770 -o deploy -g www-data "$app/shared/$dir"
done
# Both deploy and Apache write to this file.
log="$app/shared/storage/logs/laravel.log"
[ -f "$log" ] || install -m 660 -o deploy -g www-data /dev/null "$log"

echo "==> Scheduled tasks"
# Laravel decides what to run, for example the daily cleaning of the activity log.
cat > /etc/cron.d/assistant-doc <<CRON
* * * * * www-data cd $app/current/backend && php artisan schedule:run >/dev/null 2>&1
CRON
chmod 644 /etc/cron.d/assistant-doc

echo "==> Database and .env"
if [ ! -f "$app/shared/.env" ]; then
    password=$(openssl rand -hex 24)
    mariadb <<SQL
CREATE DATABASE IF NOT EXISTS assistant_doc CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'assistant_doc'@'localhost';
ALTER USER 'assistant_doc'@'localhost' IDENTIFIED BY '$password';
GRANT ALL PRIVILEGES ON assistant_doc.* TO 'assistant_doc'@'localhost';
SQL
    install -m 640 -o deploy -g www-data /dev/stdin "$app/shared/.env" <<ENV
APP_NAME="Assistant documentaire"
APP_ENV=production
APP_KEY=base64:$(openssl rand -base64 32)
APP_DEBUG=false
APP_URL=https://$domain
APP_LOCALE=fr

LOG_LEVEL=warning

DB_CONNECTION=mariadb
DB_HOST=localhost
DB_DATABASE=assistant_doc
DB_USERNAME=assistant_doc
DB_PASSWORD=$password
ENV
fi

echo "==> Apache"
sed "s/__DOMAIN__/$domain/g" "$here/apache.conf" > /etc/apache2/sites-available/assistant-doc.conf
a2enmod -q rewrite ssl
a2dissite -q 000-default-le-ssl
a2ensite -q assistant-doc
apache2ctl configtest
systemctl reload apache2

echo "Server ready. https://$domain shows an error until the first deployment."
