#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

APP_NAME="whats-this-git"
PORT=38291

echo "=========================================="
echo " [WhatsThisGit] PM2 서비스 재시작"
echo "=========================================="

if pm2 describe "$APP_NAME" > /dev/null 2>&1; then
  pm2 restart "$APP_NAME"
else
  echo "프로세스가 없어 새로 시작합니다..."
  ./scripts/start.sh
fi

echo "=========================================="
echo " [WhatsThisGit] 재시작 완료 (http://localhost:$PORT)"
echo "=========================================="
