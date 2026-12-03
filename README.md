# Quilt UI Kit

Quilt는 Svelte 5로 구현한 디자인 시스템입니다. 현재 커뮤니티 예제와 컴포넌트 문서를 제공하며, [Quilt 개발 기준서 v1.1](docs/quilt_development_plan.md)에 따라 범용 애플리케이션 UI와 AI 연동을 개발합니다. 첫 구현 대상은 독립 Overview 대시보드입니다.

작업을 시작할 때 [프로젝트 운영 기준](CONTRIBUTING.md)에서 최초 통합 절차, 브랜치·커밋·PR 규칙과 산출물 배포 방식을 확인합니다.

## 로컬 개발

CI와 같은 pnpm 9를 사용해 저장소 루트에서 실행합니다.

```bash
pnpm install --frozen-lockfile
pnpm --filter web run dev
```

-   디자인시스템: `http://localhost:5173/design-system`
-   커뮤니티 예제: `http://localhost:5173/`
-   공통 게시판 예제: `http://localhost:5173/free`

로컬 Mock 환경에서 색상·타이포·간격, UI 컴포넌트의 변형과 사용법, 게시판·댓글 패턴을 확인할 수 있습니다. 디자인시스템은 왼쪽 목차와 넓은 본문을 사용하며, 좁은 화면에서는 목차를 드로워로 엽니다. 오른쪽 패널과 홈 위젯은 문서 레이아웃에 포함하지 않습니다. 프리뷰의 변경 사항은 저장되지 않습니다.

구성요소의 타입과 사용 방법은 [디자인시스템 문서](docs/design_system.md), 구현 현황은 [개발 현황](docs/development_status.md)에 정리되어 있습니다.

새 환경에서는 Playwright 브라우저를 설치한 뒤 서버와 브라우저 테스트를 모두 실행합니다.

```bash
pnpm --filter web exec playwright install
pnpm --filter web run lint
pnpm --filter web run check
pnpm --filter web run test:unit --run
pnpm --filter web run test:e2e
pnpm --filter web run build
```

특정 브라우저 테스트만 실행할 때는 `pnpm --filter web run test:e2e e2e/design-system.test.ts` 또는 `pnpm --filter web run test:e2e e2e/demo.test.ts`를 사용합니다. 기존 npm 스크립트와 락파일 정리는 M1 작업입니다.

## Tech Stack

-   **SvelteKit 2** - Full-stack web framework
-   **Svelte 5** - Component framework
-   **TypeScript 5** - Type safety
-   **Tailwind CSS 4** - Utility-first CSS
-   **Vite 7** - Build tool

## Prerequisites

-   docker compose
-   Node.js (CI 기준 24.11.1)
-   pnpm 9

## Development

### Web Application

The main [web application](./apps/web/README.md) is located in `apps/web/`. To work on it:

```bash
docker compose up -d web
```

Access at: http://localhost:3010

### Admin Dashboard

The [admin dashboard](./apps/admin/README.md) is located in `apps/admin/`. To work on it:

```bash
docker compose up -d admin
```

Access at: http://localhost:3011

## Production Deployment

### Prerequisites

1. **Backend Network Setup**

    This project requires `angple-backend` to be running first to create the shared Docker network:

    ```bash
    # 1. Start angple-backend (creates angple-network)
    cd ../angple-backend
    docker compose up -d

    # 2. Verify network exists
    docker network ls | grep angple-network
    ```

2. **Environment Configuration**

    - `.env.production` - Production environment (SSR enabled)
    - `.env.staging` - Staging environment (SSR enabled)
    - `.env` - Local development (CSR, Mock data)

### Deployment Steps

```bash
# 1. Build and start frontend containers
docker compose -f compose.yml up -d

# 2. Check container status
docker ps | grep angple

# 3. View logs
docker compose logs -f web
```

### Network Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    angple-network                        │
│  (Created by angple-backend/docker-compose.yml)         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  angple-gateway:8080  ←─ INTERNAL_API_URL (SSR only)   │
│         ↓                                                │
│  angple-api:8081                                         │
│         ↓                                                │
│  angple-mysql:3307                                       │
│                                                          │
│  angple-web:80 (port 3010)                              │
│  angple-admin:80 (port 3011)                            │
│                                                          │
└─────────────────────────────────────────────────────────┘

Browser → PUBLIC_API_URL (https://api.damoang.net) → Backend
SSR Server → INTERNAL_API_URL (http://angple-gateway:8080) → Backend (무료)
```

### SSR Benefits

-   **SEO**: Complete HTML for search engines
-   **Performance**: Faster initial page load
-   **Traffic Cost**: Internal Docker network (free) vs external API calls (paid)

## Project Structure

```
angple/
├── apps/
│   ├── web/        # Main SvelteKit web application
│   └── admin/      # Admin dashboard (SvelteKit)
├── packages/       # Shared packages (if needed)
├── node_modules/   # Dependencies
└── package.json    # Root package configuration
```

## MCP Tools

This project is configured to work with:

-   Serena MCP
-   Context7 MCP
-   Task Manager MCP

## License

MIT
