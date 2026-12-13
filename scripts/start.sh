#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

# .env.local 또는 환경변수에서 PORT 로드 (비공개 처리)
PORT="${PORT:-}"
if [ -z "$PORT" ] && [ -f "$PROJECT_ROOT/.env.local" ]; then
  PORT=$(grep -E '^PORT=' "$PROJECT_ROOT/.env.local" | cut -d '=' -f2 | tr -d ' "\r')
fi
PORT="${PORT:-3000}"

APP_NAME="whats-this-git"

echo "=========================================="
echo " [WhatsThisGit] PM2 서비스 시작"
echo "=========================================="

# .next 빌드 산출물 확인
if [ ! -d ".next" ]; then
  echo "⚠️  .next 빌드 디렉토리가 없습니다. 빌드를 먼저 수행합니다..."
  npm run build
fi

# PM2 프로세스 존재 여부 확인 후 시작 또는 재시작
if pm2 describe "$APP_NAME" > /dev/null 2>&1; then
  echo "기존 PM2 프로세스를 재시작합니다..."
  pm2 restart "$APP_NAME" --update-env
else
  echo "새로운 PM2 프로세스를 등록하여 시작합니다..."
  pm2 start ecosystem.config.cjs
fi

pm2 save

echo "=========================================="
echo " [WhatsThisGit] 정상 구동 완료"
echo " 로컬 접속: http://localhost:$PORT"
echo "=========================================="
