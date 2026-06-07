#!/usr/bin/env bash
# Application deploy on EC2 (run as deploy user from repo root)
set -euo pipefail

APP_ROOT="${APP_ROOT:-$(cd "$(dirname "$0")/../.." && pwd)}"
cd "$APP_ROOT"

echo "==> Deploying FoodFlow from $APP_ROOT"

if [[ ! -f .env ]]; then
  echo "Missing .env — copy deploy/env/.env.production.example to .env"
  exit 1
fi

export NODE_ENV=production

echo "==> Installing API dependencies..."
npm ci --omit=dev

echo "==> Building frontend..."
if [[ -f frontend/.env.production ]]; then
  set -a && source frontend/.env.production && set +a
fi
npm ci --prefix frontend
npm run build --prefix frontend

echo "==> Python recommendation service..."
if [[ ! -d recommendation-service/.venv ]]; then
  python3 -m venv recommendation-service/.venv
fi
recommendation-service/.venv/bin/pip install -r recommendation-service/requirements.txt -q

echo "==> Sync ML service environment..."
if grep -q '^MONGO_URI=' .env; then
  grep '^MONGO_URI=' .env > recommendation-service/.env
  echo "USE_MONGO=true" >> recommendation-service/.env
fi

echo "==> PM2 reload..."
mkdir -p /var/log/foodflow
export APP_ROOT="$APP_ROOT"
pm2 startOrReload deploy/ecosystem.config.cjs --env production
pm2 save

echo "==> NGINX reload..."
if command -v nginx >/dev/null 2>&1; then
  sudo nginx -t && sudo systemctl reload nginx
fi

echo "Deploy complete. Check: pm2 status && curl -s localhost:4000/health"
