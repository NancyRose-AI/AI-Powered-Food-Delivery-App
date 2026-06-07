#!/usr/bin/env bash
# One-time EC2 bootstrap (Ubuntu 22.04/24.04). Run as ubuntu with sudo:
#   chmod +x deploy/scripts/bootstrap-ec2.sh
#   sudo ./deploy/scripts/bootstrap-ec2.sh
set -euo pipefail

APP_ROOT="${APP_ROOT:-/var/www/foodflow}"
DEPLOY_USER="${DEPLOY_USER:-ubuntu}"
NODE_MAJOR="${NODE_MAJOR:-20}"

echo "==> Updating packages..."
apt-get update -y
apt-get upgrade -y

echo "==> Installing Node.js ${NODE_MAJOR}..."
curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | bash -
apt-get install -y nodejs build-essential git nginx certbot python3-certbot-nginx python3-venv python3-pip

echo "==> Installing PM2 globally..."
npm install -g pm2

echo "==> Creating app directories..."
mkdir -p "$APP_ROOT" /var/log/foodflow /var/www/certbot
chown -R "$DEPLOY_USER:$DEPLOY_USER" "$APP_ROOT" /var/log/foodflow

echo "==> Configuring firewall (UFW)..."
if command -v ufw >/dev/null 2>&1; then
  ufw allow OpenSSH
  ufw allow 'Nginx Full'
  ufw --force enable || true
fi

echo "==> Enabling services..."
systemctl enable nginx
systemctl start nginx

cat <<EOF

Bootstrap complete.

Next steps:
  1. Clone repo to ${APP_ROOT} (or let CI/CD deploy)
  2. Copy deploy/env/.env.production.example to ${APP_ROOT}/.env and fill secrets
  3. Copy deploy/env/frontend.env.production.example to ${APP_ROOT}/frontend/.env.production
  4. Point DNS A record to this server's public IP
  5. Edit deploy/nginx/foodflow.conf — replace YOUR_DOMAIN.com
  6. Run: sudo ./deploy/scripts/setup-ssl.sh YOUR_DOMAIN.com your@email.com
  7. Run: ./deploy/scripts/deploy.sh

MongoDB Atlas: whitelist this EC2 public IP in Network Access.

EOF
