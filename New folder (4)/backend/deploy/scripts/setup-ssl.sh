#!/usr/bin/env bash
# Let's Encrypt SSL via Certbot + NGINX
# Usage: sudo ./deploy/scripts/setup-ssl.sh yourdomain.com admin@yourdomain.com
set -euo pipefail

DOMAIN="${1:?Usage: setup-ssl.sh <domain> <email>}"
EMAIL="${2:?Usage: setup-ssl.sh <domain> <email>}"
APP_ROOT="${APP_ROOT:-/var/www/foodflow}"
NGINX_CONF="$APP_ROOT/deploy/nginx/foodflow.conf"

if [[ $EUID -ne 0 ]]; then
  echo "Run with sudo"
  exit 1
fi

echo "==> Preparing NGINX config for $DOMAIN..."
sed "s/YOUR_DOMAIN.com/${DOMAIN}/g" "$NGINX_CONF" > /etc/nginx/sites-available/foodflow
ln -sf /etc/nginx/sites-available/foodflow /etc/nginx/sites-enabled/foodflow
rm -f /etc/nginx/sites-enabled/default

mkdir -p /var/www/certbot

# Temporary HTTP-only server for first certificate (comment redirect if cert missing)
if ! grep -q "ssl_certificate" /etc/nginx/sites-available/foodflow 2>/dev/null; then
  cat > /etc/nginx/sites-available/foodflow-bootstrap <<BOOT
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN} www.${DOMAIN};
    root ${APP_ROOT}/frontend/dist;
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { try_files \$uri /index.html; }
    location /api/ { proxy_pass http://127.0.0.1:4000; }
}
BOOT
  ln -sf /etc/nginx/sites-available/foodflow-bootstrap /etc/nginx/sites-enabled/foodflow
fi

nginx -t
systemctl reload nginx

echo "==> Obtaining certificate..."
certbot certonly --nginx -d "$DOMAIN" -d "www.$DOMAIN" \
  --email "$EMAIL" --agree-tos --non-interactive --redirect || \
certbot certonly --webroot -w /var/www/certbot -d "$DOMAIN" -d "www.$DOMAIN" \
  --email "$EMAIL" --agree-tos --non-interactive

echo "==> Installing full SSL NGINX config..."
sed "s/YOUR_DOMAIN.com/${DOMAIN}/g" "$NGINX_CONF" > /etc/nginx/sites-available/foodflow
ln -sf /etc/nginx/sites-available/foodflow /etc/nginx/sites-enabled/foodflow
rm -f /etc/nginx/sites-enabled/foodflow-bootstrap 2>/dev/null || true

nginx -t
systemctl reload nginx

echo "==> Certbot auto-renewal timer..."
systemctl enable certbot.timer 2>/dev/null || true
certbot renew --dry-run

echo "SSL configured for https://${DOMAIN}"
