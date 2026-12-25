# Quilt UI Kit

사람과 AI가 같은 토큰, 컴포넌트 계약, 모션 규칙으로 화면을 조립할 수 있도록 설계한 Svelte 5 디자인 시스템입니다. 색상·표면·밀도·모션의 체계를 코드와 문서에서 같은 구조로 관리하고, 실제 화면에서 변수를 조절해 결과를 검증할 수 있는 실험실(Design Lab · Overview Lab)을 함께 제공합니다.

[디자인 시스템](https://johneybi.github.io/quilt-ui-kit/design-system/) · [Design Lab](https://johneybi.github.io/quilt-ui-kit/design-system/examples/design-lab/) · [Motion Lab](https://johneybi.github.io/quilt-ui-kit/design-system/examples/design-lab/?view=motion&lab=tokens) · [Overview Lab](https://johneybi.github.io/quilt-ui-kit/design-system/examples/overview-lab/?variant=quilt&view=overview)

![Quilt Motion Lab A/B 비교 화면](docs/images/motion-ab.png)

## 디자인 의도

Quilt는 정보 밀도가 높은 대시보드와 업무 도구에서도 화면이 산만해지지 않도록 **표면 위계, 색의 절제, 수치 가독성**을 중심에 둡니다.

- **그림자 대신 표면 밝기로 나누는 위계**: 과한 그림자나 그라데이션을 쓰지 않고, 콘텐츠가 놓이는 본문은 `surface`로 밝게, 탐색 영역인 탑·사이드 내비게이션은 `chrome`(Dusty 50 기반 반투명 재질 + 20px 블러)으로 한 단계 낮춰 시선이 자연스럽게 본문에 모이게 합니다.
- **차분한 뉴트럴 골격과 의미 중심 강조**: 기본 버튼과 UI 골격은 Dusty 뉴트럴 스케일을 유지하고, 브랜드 강조와 상태(`info`·`success`·`warning`·`destructive`)만 필요한 순간에 색을 써서 데이터와 액션의 우선순위가 흐려지지 않게 합니다.
- **밀도와 수치 가독성**: `Wanted Sans`와 `tabular-nums`로 지표 숫자가 흔들리지 않게 정렬하고, `compact`(32px) · `default`(36px) · `comfortable`(44px) 3단계 밀도로 같은 컴포넌트를 업무 도구와 콘텐츠 화면 양쪽에 맞춥니다.

## 시스템 아키텍처와 AI 친화적 설계

AI가 디자인 시스템을 읽고 화면을 조립할 때 가장 자주 무너지는 지점은 **“어느 표면에 어떤 토큰을 써야 하는지”, “컴포넌트가 어떤 파트로 구성되는지”**가 암묵적으로 흩어져 있을 때입니다. Quilt는 이 규칙을 코드와 카탈로그로 명시해 사람과 AI가 같은 판단 기준을 공유하도록 설계했습니다.

- **3계층 토큰과 영역별 `@scope` 격리 (`apps/web/src/app.css`)**  
  원시 팔레트 → 뉴트럴 별칭(`--neutral-0..950`) → 역할별 의미 토큰(`--canvas-plain`, `--canvas-grouped`, `--surface`, `--chrome`, 상태 토큰)으로 계층을 나눴습니다. `oklch`·`color-mix(in oklab, ...)`·`light-dark()`와 CSS `@scope (.dark, [data-mode='dark']) to ([data-mode='light'])`를 사용해, 페이지 전체를 바꾸지 않고도 **특정 패널만 독립적으로 모드·팔레트(Dusty/Olive)·밀도를 전환**해도 바깥 레이아웃에 간섭하지 않습니다.
- **컴포넌트 아나토미와 토큰 매핑 (`design-lab/anatomy.ts`)**  
  각 컴포넌트를 단순 시각 예제로만 두지 않고, 내부 파트(Part)·셀렉터·하위 구성 요소·바인딩된 CSS 토큰(`--foreground`, `--line`, `--wash` 등)으로 해부해 두었습니다. UI 분류, Atomic 계층, 패턴 인벤토리 세 관점에서 교차 탐색할 수 있습니다.
- **카탈로그와 계약 중심 확장 (`docs/quilt_development_plan.md`)**  
  컴포넌트의 Props·상태·키보드 동작과 사용 규칙은 [구현 문서](docs/design_system.md)에 정리했고, 향후 Svelte·React 스타터와 런타임 AI 렌더러(`@json-render`)가 같은 컴포넌트 카탈로그와 데이터·액션 계약을 공유하도록 단계별 기준을 잡았습니다.

## 실험 도구와 실제 화면 검증

### Motion Lab — Foundations · Primitives · A/B 비교
모션을 임의의 CSS transition 값으로 흩어 놓지 않고 **Foundations(시간·지연·시차·공간·시각 변수)**와 **Primitives(기본 동작)**로 나눴습니다. 9종 베지어 곡선과 240Hz 적분 기반 스프링 물리(`stiffness`, `damping`, `mass`, `velocity`)를 같은 장면(목록 진입·토스트·버튼 누름·선택 이동)의 A/B 패널에 따로 걸고 동시 재생으로 비교할 수 있습니다. ([Motion Lab 열기](https://johneybi.github.io/quilt-ui-kit/design-system/examples/design-lab/?view=motion&lab=tokens) · [토큰·물리 코드](apps/web/src/routes/design-system/examples/design-lab/motion-tokens.ts))

### Overview Lab — 토큰·모션의 대시보드 적용
지표 카드(`tabular-nums`·숫자 애니메이션), 모핑 영역 차트, 주문·상품 순위 목록을 담은 업무 대시보드에 시스템을 적용한 예제입니다. 기간 전환과 데이터가 비어 있는 10월 상태(Empty state)까지 포함해 실제 화면 밀도를 검증하고, 하단 비교 도구로 시안·라이트/다크 모드·밀도를 바로 전환해 볼 수 있습니다. ([Overview Lab 열기](https://johneybi.github.io/quilt-ui-kit/design-system/examples/overview-lab/?variant=quilt&view=overview))

![Quilt Overview Lab 대시보드 화면](docs/images/overview-lab.png)

## 로컬 실행 및 검증

Node.js(`.nvmrc` 기준)와 `pnpm`을 사용합니다. 세부 브랜치·의존성 규칙은 [CONTRIBUTING.md](CONTRIBUTING.md)에 있습니다.

```bash
pnpm install --frozen-lockfile
pnpm --filter web run dev
```

개발 서버를 띄우면 `http://localhost:5173/design-system`에서 문서와 실험실을 확인할 수 있습니다. GitHub Pages용 정적 데모는 `pnpm --dir apps/web build:pages`, Docker 개발 환경은 `docker compose up --build`로 실행합니다.

```bash
pnpm --filter web exec playwright install chromium
pnpm --filter web run lint
pnpm --filter web run check
pnpm --filter web run test:unit --run
pnpm --filter web run test:e2e
pnpm --filter web run build
```

## 저장소 구성과 기술 스택

- **스택**: SvelteKit 3 · Svelte 5 · TypeScript 6 · Tailwind CSS 4 · Vite 8 · Playwright
- [`apps/web/`](apps/web/) — 디자인 시스템 문서, 영역별 테마 프리뷰, Overview, Design Lab
- [`apps/admin/`](apps/admin/) — SvelteKit 관리자 앱
- [`docs/`](docs/) — [디자인 시스템 구현 문서](docs/design_system.md), [개발 현황](docs/development_status.md), [개발 기준서 v1.1](docs/quilt_development_plan.md)

## 현재 상태와 라이선스

- 현재 Overview 대시보드, 영역별 테마 격리, Design Lab을 구현한 단계(M1)입니다. 컴포넌트는 `apps/web/src/lib` 내부에 있으며, 독립 토큰/React 패키지 분리와 AI 렌더러 검증은 [개발 현황](docs/development_status.md)에 따라 순차 진행합니다.
- 공개 데모의 대시보드·게시판 데이터는 샘플 데이터이며 프리뷰에서 바꾼 값은 저장되지 않습니다.
- 이 프로젝트는 [GNU AGPL-3.0](LICENSE) 라이선스를 따릅니다. 초기 기반 코드의 원본 MIT 저작권 고지는 [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)에 보존되어 있습니다.
