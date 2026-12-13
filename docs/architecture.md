# <span style="color:#E09F3E">W</span>hat<span style="color:#E09F3E">s</span>ThisGit 기술 아키텍처 및 시스템 가이드

본 문서는 **WhatsThisGit** 서비스의 내부 구조, 분석 파이프라인, 포트 바인딩 및 운영 스크립트 명세를 정리한 기술 참조 문서입니다.

---

## 1. 시스템 개요

WhatsThisGit은 복잡한 GitHub 저장소 주소를 전달받아, 해당 프로젝트의 존재 목적, 해결하는 문제, 핵심 기능, 기술 스택 및 설치 스니펫을 실시간으로 분석해 제공하는 개발자용 유틸리티 웹 서비스입니다.

* **프레임워크**: Next.js 15 (App Router, React 19)
* **스타일링**: Tailwind CSS v4, Motion (구 Framer Motion)
* **테마 컬러**: 일렉트릭 에메랄드 (`#10B981`) & 딥 슬레이트 다크 팔레트 (AI 오렌지/보라색 템플릿 탈피)
* **아이콘**: Phosphor Icons (`@phosphor-icons/react`)
* **파비콘(Favicon)**: Next.js 기본 파비콘 배제 및 전용 동적/벡터 파비콘 (`src/app/icon.tsx`, `src/app/icon.svg`, `src/app/apple-icon.tsx`)
* **타이포그래피 및 레이아웃**: 단어 단위 줄바꿈(`word-break: keep-all;`), 어색한 줄바꿈 방지 및 넉넉한 데스크톱 너비(`max-w-7xl`, `max-w-6xl`)
* **프로세스 관리**: PM2 (Cluster / Fork 모드)
* **할당 포트**: 로컬 `.env.local`의 `PORT` 환경 변수를 통해 격리 관리 (GitHub 미노출)

---

## 2. 분석 파이프라인 구조

```
[클라이언트 UI]
       │
       ▼  POST /api/analyze { url }
[API 엔드포인트: src/app/api/analyze/route.ts]
       │
       ├─ 1. parseRepoUrl() : URL 정규화 (다양한 github url 포맷 지원)
       ├─ 2. fetchGitHubRepo() : GitHub REST API 메타데이터 + README Base64 디코딩
       ├─ 3. analyzeHeuristically() : 마크다운 섹션 및 휴리스틱 분석
       ├─ 4. translateToKorean() : 외국어(영어, 일본어, 중국어 등) 감지 시 한국어 자동 완역
       └─ 5. summarizeWithAI() : (선택 사항) Gemini/OpenAI 환경변수 존재 시 심층 요약 강화
       │
       ▼
[구조화된 한국어 AnalysisSummary JSON 반환 (원문 대조 옵션 지원)]
```

### A. URL 정규화 (`src/lib/github.ts`)
* `https://github.com/owner/repo`
* `github.com/owner/repo`
* `owner/repo` (약칭)
* `.git` 접미사 및 하위 트리 경로(`tree/main/...`) 자동 정제

### B. 메타데이터 및 README 수집
* GitHub REST API를 호출하여 스타, 포크, 이슈 수, 기본 브랜치, 토픽 태그, 라이선스를 획득합니다.
* `GITHUB_TOKEN` 환경 변수가 설정된 경우 최대 시간당 5,000회, 미설정 시 IP 기반 60회의 요청 한도가 적용됩니다.
* `package.json` 등 매니페스트 파일을 원격 조회하여 주요 프레임워크와 의존 라이브러리를 자동 감지합니다.

### C. 하이브리드 요약 엔진
* **내장 정밀 휴리스틱**: 외부 API 키가 없어도 README의 주요 섹션(About, Features, Overview, Quick Start 코드 블록)을 즉시 파싱하여 결과를 도출합니다.
* **AI 강화 모드**: `GEMINI_API_KEY` 또는 `OPENAI_API_KEY`가 환경 변수에 제공될 경우, LLM을 통해 정교한 한국어 요약문과 페르소나별 타깃을 보강합니다.

---

## 3. UI/UX 디자인 원칙 (Anti-Slop Directives)

* **Linear-Style Devtool Aesthetic**: 불필요한 보라색/오렌지 그라데이션과 반복되는 카드 나열을 지양하고, 다크 차콜(`#090a0c`) 배경과 일렉트릭 에메랄드(`#10B981`) 엑센트, Geist 폰트로 가독성을 극대화했습니다.
* **비대칭 벤토 그리드**: 동일한 3단 카드가 아닌, 가치 제안 / 기술 스택 칩 / 타깃 및 터미널 스니펫으로 시각적 리듬을 분배했습니다.
* **한국어 단어 단위 줄바꿈 (`break-keep`) & 넉넉한 PC 뷰포트**: 글자가 단어 중간에서 1~2자 남기고 어설프게 잘리는 현상을 막기 위해 `word-break: keep-all` 및 인라인 스타일을 전역 적용하고, 데스크톱 컨테이너 너비를 `max-w-7xl` 및 `max-w-6xl`로 확장했습니다. 특히 서브타이틀 등 핵심 슬로건은 PC에서 `sm:whitespace-nowrap`을 적용하여 어색한 2줄 쪼개짐 없이 시원한 1줄 렌더링을 보장합니다.
* **브랜드 시그니처 강조 규칙**: 타이틀 및 핵심 브랜드 단어 내의 `W`, `S`, `Y` 글자에 프로젝트 고유 엑센트(에메랄드)를 부여하여 시각적 정체성을 확립했습니다.
* **프로덕션 푸터 표준**: 사용자 UI에 내부 포트나 PM2 같은 인프라 디버그 정보를 절대 노출하지 않고, 상용 서비스 수준의 깔끔한 저작권 및 프로젝트 안내를 유지하며, 제작자 크레딧(`Created by krazyeom`)에 공식 GitHub 프로필 링크([https://github.com/krazyeom](https://github.com/krazyeom))를 필수 연결합니다.

---

## 4. 운영 및 스크립트 인터페이스 (`scripts/`)

프로젝트 루트의 `scripts/` 디렉토리에 시스템 제어 쉘 스크립트가 구성되어 있습니다:

| 스크립트 | 역할 | 실행 명령어 |
| :--- | :--- | :--- |
| `scripts/build.sh` | Next.js 프로덕션 최적화 빌드 수행 | `./scripts/build.sh` |
| `scripts/start.sh` | 빌드 검증 후 PM2 프로세스 등록 및 기동 | `./scripts/start.sh` |
| `scripts/stop.sh` | PM2 프로세스 안전 중지 | `./scripts/stop.sh` |
| `scripts/restart.sh` | PM2 프로세스 재시작 | `./scripts/restart.sh` |
| `scripts/status.sh` | PM2 인스턴스 정보 및 포트 청취 상태 점검 | `./scripts/status.sh` |

---

## 5. PM2 프로세스 설정 (`ecosystem.config.cjs`)

```javascript
module.exports = {
  apps: [
    {
      name: "whats-this-git",
      script: "node_modules/next/dist/bin/next",
      args: `start -p ${port}`,
      cwd: "./",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: port,
      },
    },
  ],
};
```

## 검색 기록

분석에 성공한 저장소의 이름, 한국어 한줄 요약, 스타 수, 주 언어와 검색 시각을 브라우저 `localStorage`에 저장한다. 같은 저장소를 다시 검색하면 기존 항목을 갱신하고 목록 맨 위로 옮긴다. 개수 제한으로 오래된 기록을 자동 삭제하지 않는다.

기록을 선택하면 최신 내용을 다시 분석한다. 개별 삭제와 전체 삭제는 브라우저 저장소에도 반영된다. 기록은 기기 간 동기화하지 않으며, 브라우저 데이터를 지우면 사라진다. 저장소 접근 실패는 화면에 알리고, 잘못된 데이터는 형식을 검사해 제외한다. 문자열은 React 기본 이스케이프를 사용해 표시한다.
