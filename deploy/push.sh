#!/usr/bin/env bash
# Sends release.tar.gz to a server and puts it online. Called by deploy.yml.
#
#   DEPLOY_SSH_KEY=... bash deploy/push.sh <host> <commit>
set -euo pipefail

host=$1
release="$(date -u +%Y%m%d-%H%M%S)-${2:0:7}"
path="/var/www/assistant-doc/releases/$release"

if [ -z "${DEPLOY_SSH_KEY:-}" ]; then
    echo "::error::DEPLOY_SSH_KEY is missing. The repository owner must run deploy/setup-github.sh."
    exit 1
fi

key=$(mktemp)
trap 'rm -f "$key"' EXIT
printf '%s\n' "$DEPLOY_SSH_KEY" > "$key"

# Only servers listed in known_hosts are trusted.
on_server() {
    ssh -i "$key" -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=20 \
        -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$(dirname "$0")/known_hosts" \
        "deploy@$host" "$1"
}

on_server "mkdir '$path' && tar -xz -C '$path'" < release.tar.gz
on_server "bash '$path/deploy/release.sh' '$host'"
