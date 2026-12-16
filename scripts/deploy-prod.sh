#!/usr/bin/env bash
set -e

# ==============================================================================
# DuyDev Studio - Deploy to PRODUCTION Environment (Port 3000 / HTTPS)
# ==============================================================================

echo "🚀 [PROD DEPLOY] Updating dd-studio from origin/main..."
cd /home/anhduy/dd-studio
git fetch origin main
git reset --hard origin/main

echo "📦 [PROD DEPLOY] Installing server dependencies & building..."
cd /home/anhduy/dd-studio/server
npm ci --no-audit --no-fund
npx prisma generate
npx prisma db push --skip-generate
npm run build

echo "🔄 [PROD DEPLOY] Restarting dd-studio.service and companion Python daemons..."
pkill -f 'engines/scribd/daemon.py' || true
pkill -f 'engines/studocu/daemon.py' || true
pkill -f 'node dist/app.js' || true

if docker ps -a --format '{{.Names}}' | grep -qx 'studocu-dl' && [ -d /home/anhduy/dd-studio/engines/studocu/studocu_dl ]; then
  echo "🐳 [PROD DEPLOY] Syncing Studocu engine into studocu-dl Docker container..."
  [ -d /home/anhduy/studocu-dl/studocu_dl ] && cp -r /home/anhduy/dd-studio/engines/studocu/studocu_dl/* /home/anhduy/studocu-dl/studocu_dl/
  docker cp /home/anhduy/dd-studio/engines/studocu/studocu_dl/. studocu-dl:/app/studocu_dl/
  docker exec studocu-dl rm -rf /app/studocu_dl/__pycache__ || true
  docker restart studocu-dl || true
fi
sleep 6

echo "✅ [PROD DEPLOY] Complete! Service status:"
systemctl status dd-studio.service --no-pager || true

