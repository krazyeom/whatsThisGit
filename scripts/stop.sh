#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

APP_NAME="whats-this-git"

echo "=========================================="
echo " [WhatsThisGit] PM2 서비스 중지"
echo "=========================================="

if pm2 describe "$APP_NAME" > /dev/null 2>&1; then
  pm2 stop "$APP_NAME"
  echo "서비스가 정상 중지되었습니다."
else
  echo "실행 중인 $APP_NAME 프로세스가 없습니다."
fi
