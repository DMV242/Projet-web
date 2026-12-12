#!/usr/bin/env bash
# Puts a release online. Runs on the server as deploy, called by push.sh.
set -euo pipefail
# Apache shares the files through the www-data group.
umask 002

domain=$1
kept_releases=5
app=/var/www/assistant-doc
release=$(cd "$(dirname "$0")/.." && pwd)
previous=$(readlink "$app/current" || true)

# The switch is atomic: no request sees a half-changed site.
switch_to() {
    ln -sfn "$1" "$app/next"
    mv -T "$app/next" "$app/current"
    # Apache keeps old paths in memory until it reloads.
    sudo /usr/bin/systemctl reload apache2
}

# Asks this server, whatever the DNS says.
responds() {
    curl --silent --fail --output /dev/null --max-time 10 \
        --retry 5 --retry-delay 2 --retry-all-errors \
        --resolve "$domain:443:127.0.0.1" "https://$domain$1"
}

ln -s "$app/shared/.env" "$release/backend/.env"
ln -s "$app/shared/storage" "$release/backend/storage"

cd "$release/backend"
# The old version still runs here: migrations must suit both.
php artisan migrate --force
php artisan optimize

switch_to "$release"

if ! responds /api/health || ! responds /; then
    echo "The new version does not respond." >&2
    if [ -n "$previous" ]; then
        switch_to "$previous"
        echo "Back to $previous. Migrations were not undone." >&2
    fi
    exit 1
fi

# Names start with the date, so the oldest come first.
cd "$app/releases"
ls -1 | head -n "-$kept_releases" | xargs -r rm -rf --

echo "Online: $(basename "$release")"
