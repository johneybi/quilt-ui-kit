# Overview UI 시안 실험실 (`/design-system/examples/overview-lab`)

기존 `/design-system/examples/overview`와 E2E 테스트에 영향을 주지 않고, 로컬 레퍼런스 코드(`data/design-references/code/readable/`)의 디자인·모션 메커니즘을 Quilt 토큰 위에 직접 합성·비교하기 위해 만든 격리 프로토타입입니다.

-   **로컬 확인**: `pnpm --filter web run dev` 실행 후 `/design-system/examples/overview-lab` 접속
-   **비교 조작**: 하단 플로팅 독에서 **시안 A (`Invelo 리치`) ↔ 시안 B (`Toss 정제`) ↔ 시안 C (`Quilt`)**, **라이트/다크**, **밀도(기본/촘촘/여유)**, **모션 다시보기(`↻`)**, 독 접기(`×`) 지원

## 1. 레퍼런스별 차용 매핑 (코드 근거)

문서 요약 대신 실제 CSS·JS 메커니즘을 추출해 Quilt의 Dusty 뉴트럴과 한국어 데이터로 재해석했습니다. _(상업 템플릿 코드·에셋의 직접 복제가 아닌 비례·계단·인터랙션 구조 재구현)_

| 출처       | 참고 경로                                                                                         | 적용한 메커니즘                                                                                                                                                                                                                                       |
| :--------- | :------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Invelo** | `data/design-references/code/readable/invelo/assets/index-*.css`, `overview-*.css`, `charts-*.js` | 4단 표면 명도 계단, `20px` 반경 + 인셋 `1px` 헤어라인 + 이중 소프트 그림자, 스크롤 시 나타나는 상단바 경계선, 중앙 다크 캡슐 슬라이딩 네비게이션, 2:1 비대칭 히어로, 호버 부양(`.lab-lift`), 링 게이지·가로 순위 막대·곡선 모핑 차트, D-day 일정 타일 |
| **Quilt**  | `apps/web/src/app.css`                                                                            | Dusty 뉴트럴 스케일(`--neutral-0`~`950`) 전면 적용, Wanted Sans + `tabular-nums` + `keep-all`, `data-mode`/`data-density` 영역별 테마 계약, Bits UI(`Dialog`, `Popover`, `Accordion`)                                                                 |
| **Toss**   | `data/design-references/code/sites/`                                                              | 결론 우선 한국어 위계, 선명한 블루 포인트(`#3182f6` / 다크 `#3b89ff`)와 절제된 시맨틱 틴트, 넉넉한 행 터치 영역과 눌림 피드백(`active:scale-[0.96~0.99]`), 친절한 빈 상태(`10월`) 및 즉시 복구 버튼                                                   |
| **Tostra** | `data/design-references/code/readable/tostra/assets/overview-*.css`                               | KPI 타일 호버 시 원형 아이콘 강조색 반전(`.lab-tile:hover .lab-tile-ico`), 미니 스파크라인                                                                                                                                                            |
| **Accord** | `data/design-references/code/readable/accord/assets/dashboard-*.css`                              | 숫자 옆 한글 단위(`원`/`건`/`명`) 축소 조판(`0.58em`), 시안 B의 세로 헤어라인 단일 요약 카드                                                                                                                                                          |
| **Nurtra** | `data/design-references/code/readable/nurtra/assets/home-*.css`                                   | 4열 KPI 중 핵심 1개 다크 슬랩 강조(`.lab-tile--slab`), 라운드 행 호버 하이라이트                                                                                                                                                                      |

## 2. 파일 구성 및 모션 구조

C안은 GSAP 3.15.0으로 첫 진입과 화면 전환을 조율한다. 숫자와 기간 선택은 Svelte의 `Tween`과 `Spring`, 차트는 `requestAnimationFrame`을 사용한다. 시스템에서 동작 줄이기를 켜면 진입 모션을 건너뛴다.

-   `lab-motion.ts` — 첫 진입에 로고, 헤더, 사이드바와 카드가 순서대로 나타난다. 화면 이동 시 본문만 전환한다. 하단 ↻ 버튼으로 현재 화면에서 첫 진입을 다시 볼 수 있다.
-   `selection-marker.svelte` — 상단 메뉴, 왼쪽 메뉴, 차트 지표의 선택 표시를 이동하고 레이아웃 변화에 맞춰 위치를 보정한다.
-   `+page.svelte` — 시안 A/B/C 전환, 상단 탐색, 서브뷰(`개요`/`주문`/`고객`/`정산`), 플로팅 비교 독, `--lab-*` 스코프 토큰
-   `quilt-shell.svelte` · `lab-navigation.ts` — C안에서 상단 화면을 전환하고 왼쪽 메뉴로 세부 화면을 연다. 1024px 이상에서는 230px 메뉴를 아이콘으로 접을 수 있고, 작은 화면에서는 메뉴 버튼으로 서랍을 연다.
-   `lab-explorer.svelte` — 커뮤니티 게시글 검색과 상세, 디자인 시스템 색상·테마·댓글 예제. `?variant=quilt&view=latest`와 `?variant=quilt&view=colors`로 바로 열 수 있다.
-   `store-overview.svelte` — 시안 C의 지표 선택, 정산 상세 이동, 할 일, 최근 거래 및 상품 순위
-   `lab-data.ts` — 기간별(`오늘`, `최근 7일`, `직전 7일`, `10월` 빈 상태) 한국어 스토어 데이터 및 동적 증감률·요약 문구 계산
-   `sliding-pill.svelte` — `Spring` 물리 기반 슬라이딩 필 (`dark-capsule` 상단 네비 / `segmented` 기간·카드 탭 공용)
-   `animated-number.svelte` — `Tween` 숫자 카운트업 + `tabular-nums` + Accord식 단위 축소 조판
-   `morph-area-chart.svelte` — 단조 3차 보간과 61개 샘플로 일별·시간대별 지표를 전환하고 원·건·명 단위를 표시한다. 포인터·키보드 크로스헤어 및 증감률 툴팁, 좁은 화면(`<=420px`) x축 라벨 간격 보정
-   `health-ring.svelte` — `expo-out` 원형 SVG 게이지 + 상태 배지 (`compact` 모드 지원)
-   `rank-bars.svelte` — `scaleX` 순차 성장 가로 순위 막대
-   `sparkline.svelte` — KPI 타일용 미니 SVG 스파크라인
-   `activity-feed.svelte` — Bits UI `Accordion` 기반 주문·환불 활동 목록

## 3. 토큰 경계 및 색상 교체 지점

C안은 `app.css`의 배경 토큰을 사용한다. 상단 헤더는 `--chrome-soft`(Dusty 75)를 사용한다. 사이드바와 본문은 같은 배경을 공유한다. 두 영역 사이에는 카드 경계색으로 1px 세로선을 그리고 위아래에 각각 24px 여백을 둔다. 목록과 일반 본문은 `--canvas-plain`(흰색), 여러 패널을 묶는 화면은 `--canvas-grouped`(Dusty 25)를 적용한다. 개요·고객·정산과 게시글 상세에서 그룹 배경을 사용한다. 다른 화면에서도 `bg-chrome-soft`, `bg-canvas-plain`, `bg-canvas-grouped`를 사용할 수 있다. 다크 모드에서는 같은 토큰이 화면의 색상 모드를 따른다.

C안의 기본 면은 `--surface-solid`, 카드는 `--surface-panel`과 `--panel-shadow`, 팝오버는 `--surface-overlay`와 `--overlay-shadow`를 사용한다. 라이트 모드의 카드 배경은 흰색 60%이며 안쪽 흰색 선과 바깥쪽 남색 선을 각각 1px씩 그림자로 그린다. 디자인 시스템의 색상 화면에서 세 표면을 같은 배경 위에 비교할 수 있다.

`+page.svelte`의 `<style>` 블록 내 `[data-slot='overview-lab']`에 토큰이 스코프되어 있습니다.

-   **뉴트럴 표면/보더/그림자**: `--lab-canvas`, `--lab-card`, `--lab-card-2`, `--lab-well`, `--lab-panel`, `--lab-line*`, `--lab-shadow*`가 모두 `app.css`의 `--neutral-*` (Dusty)를 참조합니다.
-   **강조 색상 교체**: 라이트/다크 각각의 `--lab-accent`, `--lab-accent-hi`, `--lab-accent-soft`, `--lab-accent-text`, `--lab-accent-ink`, `--lab-accent-glow` 6개 변수만 바꾸면 블루 외 다른 브랜드 팔레트(Dusty, Olive 등)로 즉시 전환됩니다.

## 4. 시안 비교 포인트 및 다음 단계 (핸드오프 체크리스트)

-   **시안 A (`Invelo 리치`)**: 2:1 비대칭 히어로 + 4열 리프트 KPI 타일(다크 슬랩 1개 포함) + 하단 3열 상세 카드. 정보량과 입체감이 풍부한 대시보드 방향.
-   **시안 B (`Toss 정제`)**: 단일 통합 요약 카드 + 2열 집중 영역(차트 / 최근 활동·할 일 탭 통합) + 하단 2열 인사이트. 차분하고 스캔 속도가 빠른 한국형 핀테크·업무툴 방향.

-   **시안 C (`Quilt`)** — `/design-system/examples/overview-lab?variant=quilt`에서 바로 연다. 총 매출·총 주문·구매 고객·환불 중 하나를 선택한 뒤 조회 기간을 바꿔 같은 지표를 비교한다. 정산 금액을 누르면 상세로 이동한다. 정산 리포트 버튼은 현재 기간의 요약을 클립보드에 복사한다.

### 이어서 진행할 작업

1. 시안 A/B/C를 직접 조작하며 영역별로 비교 (예: 쉘·히어로·KPI·차트·리스트별 취사선택, 모션 속도·카드 깊이감 미세 조정)
2. 확정된 레이아웃과 인터랙션을 정식 경로(`apps/web/src/routes/design-system/examples/overview/`)에 반영
3. 반복되는 표면·그림자·모션 토큰을 `apps/web/src/app.css`로 승격하고, 재사용 컴포넌트를 `apps/web/src/lib/components/dashboard/` 또는 `blocks/`로 추출
4. `apps/web/e2e/overview.test.ts`·`docs/development_status.md` 업데이트 및 정식 반영 완료 후 `overview-lab/` 유지 또는 제거 결정

### 검증 명령

```bash
pnpm --filter web run check
pnpm --filter web run lint
pnpm --filter web run build
```
