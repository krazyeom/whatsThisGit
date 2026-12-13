# <span style="color:#10B981">W</span>hat<span style="color:#10B981">s</span>ThisGit

> 깃헙(GitHub) 주소만 넣으면 1초 만에 프로젝트의 존재 이유, 해결하는 문제, 핵심 기능, 기술 스택을 요약해주는 개발자용 유틸리티 서비스입니다.

---

## 🌟 주요 기능

* **1초 핵심 요약 (One-Liner)**: 저장소의 목적과 본질을 한눈에 알기 쉽게 요약
* **해결하는 문제 (Problems Solved)**: 긴 README 분석을 통해 어떤 문제를 해결하는지 추출
* **기술 스택 & 생태계 (Tech Stack)**: 사용 언어, 프레임워크, 라이브러리, 토픽 자동 분류
* **빠른 시작 스니펫 (Quick Start)**: 설치 및 실행 명령어를 터미널 블록으로 즉시 확인
* **유연한 주소 입력**: `https://github.com/owner/repo`, `github.com/owner/repo`, `owner/repo` 모두 지원
* **하이브리드 엔진**: 키 설정 없이도 고품질 마크다운 구조 분석 제공 + Gemini/OpenAI 키 등록 시 심층 요약 확장

---

## 🚀 빠른 시작 및 스크립트 제어

본 프로젝트는 **Next.js 15** 기반으로 빌드되며, **PM2**를 통해 백그라운드 서비스로 안정 관리됩니다. 포트는 로컬 환경변수(`.env.local`의 `PORT`)를 통해 격리 관리됩니다.

### 1. 의존성 설치
```bash
npm install
```

### 2. 로컬 환경 변수 설정
`.env.local` 파일을 생성하여 포트 및 필요 키를 설정합니다 (해당 파일은 `.gitignore`에 등록되어 GitHub에 커밋되지 않습니다):
```bash
PORT=3000 # 원하는 로컬 포트 번호 설정
```

### 2. 운영 스크립트 (`scripts/`)
```bash
# 프로덕션 빌드
./scripts/build.sh

# PM2 서비스 시작
./scripts/start.sh

# PM2 서비스 상태 및 포트 점검
./scripts/status.sh

# 서비스 재시작
./scripts/restart.sh

# 서비스 중지
./scripts/stop.sh
```

---

## ⚙️ 환경 변수 (선택 사항)

`.env.local` 파일을 생성하여 아래 값을 설정할 수 있습니다:

```env
# GitHub API Rate Limit 확장용 토큰 (시간당 5,000회 지원)
GITHUB_TOKEN=your_github_personal_access_token

# AI 심층 요약 활성화 (택 1 또는 미설정 시 내장 휴리스틱 작동)
GEMINI_API_KEY=your_gemini_api_key
OPENAI_API_KEY=your_openai_api_key
```

---

## 🛠️ 기술 스택

* **Framework**: Next.js 15 (App Router), React 19, TypeScript
* **Styling**: Tailwind CSS v4, Motion (`motion/react`)
* **Icons**: Phosphor Icons (`@phosphor-icons/react`)
* **Process Manager**: PM2

---

## 👤 제작자

Created by kraz<span style="color:#10B981; font-weight:bold;">y</span>eom  
GitHub: [https://github.com/krazyeom/whatsThisGit](https://github.com/krazyeom/whatsThisGit)
