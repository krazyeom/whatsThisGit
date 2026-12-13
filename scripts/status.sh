#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

APP_NAME="whats-this-git"
PORT=38291

echo "=========================================="
echo " [WhatsThisGit] PM2 및 포트($PORT) 상태 점검"
echo "=========================================="

pm2 describe "$APP_NAME" || echo "PM2에 $APP_NAME 프로세스가 등록되어 있지 않습니다."

echo ""
echo "--- 포트 $PORT 리스닝 상태 ---"
if command -v ss > /dev/null 2>&1; then
  ss -tulpn | grep "$PORT" || echo "포트 $PORT 리스닝 프로세스 없음"
elif command -v lsof > /dev/null 2>&1; then
  lsof -i :"$PORT" || echo "포트 $PORT 리스닝 프로세스 없음"
fi
