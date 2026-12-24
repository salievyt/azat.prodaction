#!/usr/bin/env bash
# Build both images locally and roll them out over SSH.
#   DEPLOY_HOST=user@host PROXY_NETWORK=name deploy/deploy.sh
# PROXY_NETWORK is only needed on the first run, when ~/azat/.env is created.
set -euo pipefail
cd "$(dirname "$0")/.."
host=${DEPLOY_HOST:?set DEPLOY_HOST=user@host}
domain=${DOMAIN:-azat.bsc.kg}
tag=$(git rev-parse HEAD)

docker build --platform linux/amd64 -t "azat-web:$tag" \
  --build-arg CMS_MEDIA_URL="https://$domain" --build-arg SITE_URL="https://$domain" .
docker build --platform linux/amd64 -t "azat-cms:$tag" backend

docker save "azat-web:$tag" "azat-cms:$tag" | gzip | ssh "$host" 'gunzip | docker load'
ssh "$host" 'mkdir -p ~/azat'
scp -q deploy/compose.yaml deploy/nginx.conf "$host:azat/"

ssh "$host" "DOMAIN='$domain' NETWORK='${PROXY_NETWORK:-}' TAG='$tag' bash -s" <<'REMOTE'
set -euo pipefail
cd ~/azat
if [ ! -f .env ]; then
  [ -n "$NETWORK" ] || { echo "First run: set PROXY_NETWORK"; exit 2; }
  umask 077
  {
    echo "DOMAIN=$DOMAIN"
    echo "PROXY_NETWORK=$NETWORK"
    echo "IMAGE_TAG="
    for k in DJANGO_SECRET_KEY REVALIDATE_SECRET BOOKING_API_KEY; do echo "$k=$(openssl rand -hex 32)"; done
  } > .env
fi
old=$(sed -n 's/^IMAGE_TAG=//p' .env)
sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$TAG/" .env
docker compose up -d --wait --wait-timeout 180
docker compose up -d --force-recreate azat-proxy # pick up nginx.conf changes
# Drop the page prerendered at build time, so it is rebuilt from the CMS.
docker compose exec -T azat-cms python -c "
import os, urllib.request as u
u.urlopen(u.Request('http://azat-web:3000/api/revalidate', method='POST', headers={'X-Revalidate-Secret': os.environ['REVALIDATE_SECRET']}), timeout=10)
"
# Keep the current and previous images.
for repo in azat-web azat-cms; do
  docker images "$repo" --format '{{.Tag}}' | grep -vxF -e "$TAG" -e "${old:-$TAG}" | sed "s/^/$repo:/" | xargs -r docker rmi || true
done
echo "Deployed $TAG"
REMOTE
