# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

Quilt는 Svelte 5, SvelteKit 2와 TypeScript 기반의 모노레포입니다. 신규 UI 작업은 [개발 기준서 v1.1](docs/quilt_development_plan.md)을 따르고, 기존 컴포넌트 API는 [구현 문서](docs/design_system.md), 진행 상태는 [개발 현황](docs/development_status.md)에서 확인합니다.

## 필수 명령어

### 개발 환경 실행

```bash
# 저장소 루트에서 pnpm 9 사용
pnpm install --frozen-lockfile
pnpm --filter web run dev
pnpm --filter admin run dev

# Docker Compose 사용 시
docker compose up -d web        # http://localhost:3010
docker compose up -d admin      # http://localhost:3011
```

### 빌드 및 테스트

저장소 루트에서 실행합니다. 관리자 앱은 필터를 `admin`으로 바꿉니다.

```bash
pnpm --filter web exec playwright install
pnpm --filter web run lint
pnpm --filter web run check
pnpm --filter web run test:unit --run
pnpm --filter web run test:e2e
pnpm --filter web run build
```

### 단일 테스트 실행

```bash
pnpm --filter web run test:unit --run src/lib/community/format.spec.ts
pnpm --filter web run test:e2e e2e/design-system.test.ts
```

## 기술 스택 및 아키텍처

### 핵심 기술

- **Svelte 5.0** (Rune 모드 강제 적용)
- **SvelteKit 2.22** (Full-stack framework)
- **TypeScript 5.0** (strict mode)
- **Tailwind CSS 4.0** (유틸리티 기반 스타일링)
- **Vite 7.0** (개발 서버 및 빌드 도구)
- **pnpm** (패키지 관리자)
- **shadcn-svelte** (UI 컴포넌트 시스템)
- **Lucide** (아이콘 라이브러리)
- **bits-ui** (Headless UI 컴포넌트)

### 배포 방식

- 웹은 [adapter-node](apps/web/svelte.config.js)로 빌드하고 프로덕션에서 Node.js로 SSR을 제공합니다.
- 관리자는 [adapter-static](apps/admin/svelte.config.js)으로 빌드하고 Caddy로 정적 파일을 제공합니다.
- 개발용 Compose의 포트 매핑은 web 3010 → 80, admin 3011 → 80입니다.

### 프로젝트 구조

```
angple/
├── apps/
│   ├── web/                    # 메인 웹 애플리케이션
│   │   └── src/
│   │       ├── lib/
│   │       │   ├── api/        # API 클라이언트 및 타입
│   │       │   ├── components/
│   │       │   │   ├── features/   # 기능별 컴포넌트 (economy, gallery, group, recommended, etc.)
│   │       │   │   ├── layout/     # 레이아웃 컴포넌트 (header, footer, sidebar, panel)
│   │       │   │   └── ui/         # shadcn-svelte UI 컴포넌트
│   │       │   ├── assets/         # 정적 자산
│   │       │   └── utils.ts        # 유틸리티 함수
│   │       ├── routes/             # SvelteKit 라우팅
│   │       │   ├── +layout.svelte  # 전역 레이아웃
│   │       │   ├── +page.svelte    # 홈페이지
│   │       │   └── free/           # 자유게시판 라우트 예시
│   │       ├── app.html            # HTML 템플릿
│   │       ├── app.css             # 전역 스타일 (Tailwind)
│   │       └── app.d.ts            # TypeScript 타입 정의
│   └── admin/                  # 관리자 대시보드 (구조 동일)
├── packages/                   # 공유 패키지 (필요시)
├── compose.yml                 # 프로덕션 Docker Compose
├── compose.override.yml        # 개발 환경 오버라이드 (볼륨 마운트)
└── package.json                # 루트 워크스페이스 설정
```

## 코딩 규칙 및 컨벤션

### Svelte 5 Rune 모드 (필수)

이 프로젝트는 `compilerOptions.runes: true`로 설정되어 있어 **Rune 모드가 강제 적용**됩니다.

**상태 관리:**
```svelte
<script lang="ts">
    // ✅ Svelte 5 Rune 모드
    let count = $state(0);
    let doubled = $derived(count * 2);

    $effect(() => {
        console.log('카운트 변경:', count);
    });
</script>
```

**이벤트 핸들러:**
```svelte
<!-- ❌ 구버전 문법 (deprecated) -->
<button on:click={handleClick}>클릭</button>

<!-- ✅ Svelte 5 권장 문법 -->
<button onclick={handleClick}>클릭</button>
```

### 파일 및 컴포넌트 네이밍

- **컴포넌트 파일명**: `kebab-case` (예: `economy-post-list.svelte`)
- **TypeScript 파일**: `kebab-case` 또는 `camelCase`
- **디렉터리**: `kebab-case`
- **주석**: 한글로 작성

### 컴포넌트 구조화

**features 디렉터리 구조 예시:**
```
components/features/recommended/
├── components/               # 하위 컴포넌트
│   ├── ai-trend/
│   │   ├── ai-trend-card.svelte
│   │   ├── headline-rotator.svelte
│   │   └── index.ts
│   ├── post-list/
│   │   ├── post-list.svelte
│   │   └── index.ts
│   └── tabs/
├── utils/                    # 유틸리티 함수
│   ├── format-number.ts
│   └── recommend-badge.ts
├── recommended-posts.svelte  # 메인 컴포넌트
└── index.ts                  # 공개 API
```

**원칙:**
- 각 feature는 독립적으로 작동
- `index.ts`로 공개 API 명시
- 공통 로직은 `utils` 디렉터리로 분리

### UI 컴포넌트 시스템

기존 Quilt 구성요소와 공통 계약을 먼저 확인합니다. Select, Dialog, Drawer는 Bits UI의 키보드·포커스 처리를 우선 활용하고, 새 속성과 상태는 디자인 시스템 문서와 예제에 함께 반영합니다.

**사용 예시:**
```svelte
<script lang="ts">
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
    import User from '@lucide/svelte/icons/user';
</script>

<Card class="w-full max-w-md">
    <CardHeader>
        <CardTitle>카드 제목</CardTitle>
    </CardHeader>
    <CardContent>
        <Button>
            <User class="mr-2 h-4 w-4" />
            버튼
        </Button>
    </CardContent>
</Card>
```

## API 클라이언트 아키텍처

### 위치
- **파일**: `apps/web/src/lib/api/client.ts`
- **타입**: `apps/web/src/lib/api/types.ts`
- **Mock 데이터**: `apps/web/src/lib/api/mock-data.ts`

### 특징

**Mock 모드 지원:**
- 로컬스토리지 `damoang_use_mock` 플래그로 제어
- 기본값: `true` (개발 편의성)
- Mock 데이터 응답 시 인위적 지연 추가 (200-300ms)

**싱글톤 패턴:**
```typescript
import { apiClient } from '$lib/api';

// Mock 모드 전환
apiClient.setMockMode(false);

// 데이터 조회
const posts = await apiClient.getFreePosts(1, 10);
```

### 보안 이슈 (중요)

⚠️ **현재 accessToken을 localStorage에 저장** → XSS 공격에 취약

**권장 개선 사항:**
1. `refreshToken` → httpOnly cookie (서버에서만 접근)
2. `accessToken` → 메모리 저장 (페이지 로드 시마다 재발급)
3. CSRF 보호 (`SameSite=Strict`)

**자세한 내용**: `apps/web/src/lib/api/SECURITY.md` 참고

## 테스트 전략

### 테스트 프레임워크

- **단위 테스트**: Vitest + @testing-library/svelte
- **E2E 테스트**: Playwright
- **브라우저 테스트**: @vitest/browser

### 파일 네이밍

- `*.test.ts`, `*.spec.ts` → 단위 테스트
- `*.e2e.ts` → E2E 테스트

### 테스트 실행 흐름

```bash
# 저장소 루트에서 서버와 브라우저 프로젝트를 함께 실행
pnpm --filter web run test:unit --run
pnpm --filter web run test:e2e
```

## 환경 변수

### 개발 환경

```bash
# .env.local (Git 무시됨)
VITE_API_BASE_URL=http://localhost:8080
```

### 환경별 포트

- **Web 개발 서버**: http://localhost:5173
- **Web 미리보기**: http://localhost:4173
- **Admin 개발 서버**: http://localhost:5174
- **Admin 미리보기**: http://localhost:4174

## Docker Compose 사용법

### 개발 환경

```bash
# compose.override.yml 자동 병합됨
docker compose up -d web

# 특징:
# - 소스 코드 볼륨 마운트 (hot reload)
# - node_modules 볼륨 분리 (성능 향상)
# - target: development
```

### 프로덕션 빌드

```bash
docker compose -f compose.yml up -d

# 특징:
# - 멀티 스테이지 빌드
# - web은 Node.js SSR, admin은 Caddy 정적 서빙
# - target: production
```

## 문제 해결

### 자주 발생하는 문제

**타입 에러:**
```bash
pnpm check
# 오류 수정 후 재검사
```

**린트 에러:**
```bash
pnpm lint          # 검사
pnpm format        # 자동 수정
```

**캐시 문제:**
```bash
rm -rf .svelte-kit node_modules
pnpm install
```

**Docker 볼륨 초기화:**
```bash
docker compose down -v
docker compose up -d --build
```

## Git 워크플로우

[프로젝트 운영 기준](CONTRIBUTING.md)을 따릅니다. 작업 전 현재 브랜치, 추적 대상, 기존 변경과 [첫 통합 상태](docs/development_status.md)를 확인합니다. Quilt의 푸시 및 PR 대상은 `origin`의 `johneybi/quilt-ui-kit`입니다.

첫 통합 이후에는 `origin/main`에서 짧은 작업 브랜치를 만들고 결과 단위로 PR을 엽니다. 커밋과 PR 제목은 `type(scope): 한국어 변경 요약`으로 작성합니다. 병합은 일반 PR에 squash를 사용합니다. 검사 결과는 실제 실행 기록을 바탕으로 [PR 템플릿](.github/pull_request_template.md)에 남깁니다.

## 워크스페이스 관리

### 패키지 설치

```bash
# 루트 워크스페이스 의존성
pnpm add -Dw <package>

# 특정 앱 의존성
pnpm add <package> --filter web
pnpm add <package> --filter admin

# 또는 직접 이동
cd apps/web && pnpm add <package>
```

### 공유 패키지 생성 (필요시)

```bash
mkdir -p packages/shared
cd packages/shared
pnpm init
```

## MCP 도구 통합

이 프로젝트는 다음 MCP 서버를 지원합니다:
- **Serena MCP**: 작업 자동화
- **Context7 MCP**: 라이브러리 문서 참조
- **Task Manager MCP**: 작업 관리

## 참고 문서

- SvelteKit 2 공식 문서: https://svelte.dev/docs/kit
- Tailwind CSS 4 문서: https://tailwindcss.com
- shadcn-svelte: https://www.shadcn-svelte.com
- Playwright: https://playwright.dev
