#!/usr/bin/env bash
# Puts the newest code of this branch on the server. Saves a copy of the databases first: ./update.sh
set -euo pipefail
cd "$(dirname "$0")"
umask 077
mkdir -p backups
file="backups/$(date +%Y-%m-%d-%H%M).sql.gz"
docker compose exec -T db pg_dumpall -U postgres --clean --if-exists | gzip > "$file"
echo "Databases saved in $file"
# Keeps the ten newest copies.
ls -1t backups/*.sql.gz | tail -n +11 | xargs -r rm --
git pull --ff-only
docker compose build
docker compose up -d --remove-orphans
docker image prune -f >/dev/null
docker compose ps
