#!/bin/bash
set -e

# 프로젝트 루트 디렉토리 탐색
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_ROOT"

echo "=========================================="
echo " [WhatsThisGit] Next.js 프로덕션 빌드 시작"
echo "=========================================="

npm run build

echo "=========================================="
echo " [WhatsThisGit] 빌드 완료"
echo "=========================================="
