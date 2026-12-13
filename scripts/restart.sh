#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

APP_NAME="whats-this-git"

# .env.local 또는 환경변수에서 PORT 로드
PORT="${PORT:-}"
if [ -z "$PORT" ] && [ -f "$PROJECT_ROOT/.env.local" ]; then
  PORT=$(grep -E '^PORT=' "$PROJECT_ROOT/.env.local" | cut -d '=' -f2 | tr -d ' "\r')
fi
PORT="${PORT:-3000}"

echo "=========================================="
echo " [WhatsThisGit] PM2 서비스 재시작"
echo "=========================================="

if pm2 describe "$APP_NAME" > /dev/null 2>&1; then
  pm2 restart "$APP_NAME" --update-env
else
  echo "프로세스가 없어 새로 시작합니다..."
  ./scripts/start.sh
fi

echo "=========================================="
echo " [WhatsThisGit] 재시작 완료 (http://localhost:$PORT)"
echo "=========================================="
