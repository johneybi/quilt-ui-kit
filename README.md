# Quilt UI Kit

**Design tokens, component states, and motion in a working UI system**

Quilt는 Svelte 5 기반 디자인 시스템입니다. 색상·테마·밀도에 따라 컴포넌트와 실제 화면이 어떻게 달라지는지 살펴보고, 모션 변수를 조절해 서로 다른 인터랙션을 비교할 수 있습니다.

[디자인 시스템](https://johneybi.github.io/quilt-ui-kit/design-system/) · [Motion Foundations](https://johneybi.github.io/quilt-ui-kit/design-system/examples/design-lab/?view=motion&lab=tokens) · [Overview Lab](https://johneybi.github.io/quilt-ui-kit/design-system/examples/overview-lab/?variant=quilt&view=overview)

![Quilt Motion Foundations의 A/B 비교 화면. 동일 장면의 지속 시간을 1500ms와 360ms로 각각 설정하고 시간 곡선을 비교](docs/images/motion-ab.png)

*실제 공개 Design Lab — 같은 장면에서 duration과 easing 등을 독립적으로 설정하고 애니메이션과 시간 곡선을 함께 확인합니다.*

## 디자인 엔지니어링 포인트

- **Token & theme** — 공통 의미 토큰과 팔레트, 테마, 밀도를 구성해 화면별 스타일과 상태 표현을 연결했습니다.
- **Component patterns** — 기본 UI에서 게시판·댓글·대시보드 등의 조합 패턴까지 실제 예제로 구성했습니다.
- **Motion experiments** — Foundations와 Primitives를 나누고 시간·가속도·공간 변수를 바꿀 수 있는 비교 환경을 만들었습니다.

[디자인시스템 구현 문서](docs/design_system.md) · [테마 상태 코드](apps/web/src/lib/stores/theme.svelte.ts) · [Motion Lab 구현](apps/web/src/routes/design-system/examples/design-lab/token-lab.svelte)

## 시스템을 화면에 적용하기

![Quilt Overview Lab. 합성 매출 지표, 추이 차트, 주문과 상품 현황을 구성한 대시보드](docs/images/overview-lab.png)

*실제 공개 Overview Lab — 합성 데이터를 기간별로 바꾸고 데이터가 비어 있는 10월 상태까지 확인할 수 있습니다. 하단 비교 도구에서 시안·모드·밀도를 바꿀 수 있습니다.*

## 포트폴리오 데모

-   [디자인시스템](https://johneybi.github.io/quilt-ui-kit/design-system/) — 색상·테마·컴포넌트
-   [Overview](https://johneybi.github.io/quilt-ui-kit/design-system/examples/overview/) — 대시보드와 기간별 데이터
-   [Design Lab](https://johneybi.github.io/quilt-ui-kit/design-system/examples/design-lab/) — UI 인벤토리와 모션 변수 실험
-   [Overview Lab](https://johneybi.github.io/quilt-ui-kit/design-system/examples/overview-lab/?variant=quilt&view=overview) — 시안 비교와 상태 탐색

`pnpm --dir apps/web build:pages`로 합성 데이터를 사용하는 정적 데모를 생성합니다. 기존 `pnpm --dir apps/web build` 명령은 Node 서버를 빌드합니다. 로컬 참조 자료의 미리보기는 로컬 실행에서 사용할 수 있습니다.

## 로컬 개발

프로젝트의 개발·검증 범위는 [개발 기준서](docs/quilt_development_plan.md)와 [운영 기준](CONTRIBUTING.md)을 참고합니다.

Node.js는 `.nvmrc`의 24.11.1, pnpm은 루트 `package.json`의 10.34.9를 기준으로 합니다. 저장소 루트에서 Corepack을 활성화한 뒤 `pnpm --version`이 `10.34.9`인지 확인합니다.

```bash
corepack enable
pnpm --version
pnpm install --frozen-lockfile
pnpm --filter web run dev
```

-   디자인시스템: `http://localhost:5173/design-system`
-   커뮤니티 예제: `http://localhost:5173/`
-   공통 게시판 예제: `http://localhost:5173/free`

로컬 Mock 환경에서 색상·타이포·간격, UI 컴포넌트의 변형과 사용법, 게시판·댓글 패턴을 확인할 수 있습니다. 디자인시스템은 왼쪽 목차와 넓은 본문을 사용하며, 좁은 화면에서는 목차를 드로워로 엽니다. 프리뷰의 변경 사항은 저장되지 않습니다.

구성요소의 타입과 사용 방법은 [디자인시스템 문서](docs/design_system.md), 구현 현황은 [개발 현황](docs/development_status.md)에 정리되어 있습니다.

새 환경에서는 Chromium을 설치하고 아래 검사를 실행합니다. 관리자 앱은 `web`을 `admin`으로 바꿔 검사합니다. 두 앱의 E2E 테스트는 같은 포트 4173을 사용하므로 순서대로 실행합니다.

```bash
pnpm --filter web exec playwright install chromium
pnpm --filter web run lint
pnpm --filter web run check
pnpm --filter web run test:unit --run
pnpm --filter web run test:e2e
pnpm --filter web run build
```

특정 브라우저 테스트만 실행할 때는 `pnpm --filter web run test:e2e e2e/design-system.test.ts` 또는 `pnpm --filter web run test:e2e e2e/demo.test.ts`를 사용합니다. 의존성 변경은 루트 `pnpm-lock.yaml`에만 기록합니다. 새 버전은 공개된 지 7일이 지난 뒤 선택합니다.

## Tech Stack

-   **SvelteKit 3** - Full-stack web framework
-   **Svelte 5** - Component framework
-   **TypeScript 6** - Type safety
-   **Tailwind CSS 4** - Utility-first CSS
-   **Vite 8** - Build tool

## Docker Compose

루트에서 `docker compose up --build`로 개발 서버를 시작합니다. 프로덕션 이미지 빌드는 `docker compose -f compose.yml build`로 검증합니다. 기본 포트는 web 3010, admin 3011이며 `.env.example`에서 포트 설정을 확인할 수 있습니다.

## Project Structure

```
quilt-ui-kit/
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
