# Quilt 디자인 시스템 구현 문서

현재 `apps/web`에서 사용할 수 있는 컴포넌트와 동작을 정리합니다. 테마 영역, 새 Props와 AI 연동의 개발 기준은 [Quilt 개발 기준서 v1.1](quilt_development_plan.md)을 따릅니다.

## 구현과 사용

`/design-system`은 Quilt의 스타일, UI 컴포넌트와 커뮤니티 패턴을 확인하는 문서입니다. 기존 로고와 Header를 공유하고, 왼쪽 네비게이션은 디자인시스템 목차로 구성합니다. 본문은 남은 너비를 사용합니다. `app.css`의 기존 토큰이 기준입니다.

### 문서 레이아웃

-   최대 1440px 컨테이너, 64px 탑 네비게이션(모바일 48px), 230px 사이드 네비게이션을 사용합니다.
-   1024px 미만에서는 왼쪽 목차를 헤더의 드로워로 옮깁니다. 목차를 선택하면 해당 섹션으로 이동하고 드로워를 닫습니다.
-   탑 네비게이션은 스타일·컴포넌트·커뮤니티 패턴으로 이동하며 문서에서는 스크롤해도 유지됩니다.
-   문서 바탕과 왼쪽 위 라운딩은 헤더 아래에 고정되어 본문 스크롤 중에도 유지됩니다. 헤더에는 스크롤에 따른 추가 그림자를 적용하지 않습니다. 로고 높이는 데스크톱 32px, 모바일 24px입니다.
-   문서의 메인은 `surface`로 밝게, 탑·사이드 네비게이션은 `chrome`으로 한 단계 낮춰 표시합니다. 컴포넌트 문서의 바탕은 투명하게, 경계는 옅게 표시하며 그림자를 사용하지 않습니다. 실제 UI 컴포넌트 예제는 자체 스타일을 유지합니다.
-   라이트 네비게이션은 Dusty 50을 바탕으로 사용합니다. `Header surface="chrome"`과 사이드 메뉴의 `navigation-surface`는 동일한 반투명 바탕과 20px 배경 블러를 공유합니다. 높이에 따라 색이 달라지는 그라데이션은 사용하지 않으며, 탑 바의 가장자리에 얇은 하이라이트를 적용합니다. 다크 모드에서는 하이라이트를 줄이며, 블러 미지원 환경에서는 공통 기본 바탕색으로 표시합니다.
-   `--chrome-tint`, `--chrome-edge`, `--chrome-blur`로 재질을 조절합니다. 모바일 드로워는 같은 재질을 사용하되 바탕의 불투명도를 높여 글자 가독성을 유지합니다.
-   기본 뉴트럴 스케일은 `--neutral-50`부터 `--neutral-950`까지 Dusty 팔레트에 연결합니다. 글자, 바탕, 테두리, 입력, 기본 버튼과 사이드바의 의미 토큰은 이 스케일을 참조합니다. 문서 전체의 모드는 라이트·다크·시스템 중에서 선택합니다.
-   `navigation.ts`가 데스크톱과 모바일 목차를 함께 정의합니다. `Specimen`은 컴포넌트 설명, 실행 가능한 예제, 펼칠 수 있는 사용법을 묶습니다.

### 영역별 테마

`/design-system#themes`에서 같은 게시글을 두 설정으로 비교합니다. 각 패널의 선택은 문서의 저장된 테마와 독립적입니다. 모드·팔레트·밀도는 각각 가장 가까운 상위 설정을 따릅니다.

```svelte
<section data-mode="dark" data-palette="olive" data-density="compact">
    <Button variant="brand">전체 글 보기</Button>
</section>
```

-   `data-mode`는 `light` 또는 `dark`를 받습니다. 표면, 글자, 테두리와 브라우저 컨트롤이 함께 바뀝니다. 정렬 메뉴는 해당 패널 안에 선언한 네이티브 팝오버로 열어 테마를 상속합니다.
-   `data-palette`는 기본 `dusty`와 `olive`를 지원합니다. `Button variant="brand"`와 `Badge variant="brand"`는 각각 브랜드 전경·배경과 옅은 배경을 사용합니다. 기본 버튼은 Dusty 뉴트럴을 사용합니다.
-   `data-density`는 `compact`, `default`, `comfortable` 순으로 기본 버튼 높이를 32·36·44px, 입력 최소 높이를 40·44·48px로 설정합니다. 카드 좌우 여백은 16·24·32px입니다.
-   제목은 `text-quilt-page`, `text-quilt-section`, `text-quilt-card`, 지표는 `text-quilt-metric`과 `tabular-nums`를 사용합니다.

### 기존 화면과의 연결

-   기존 홈의 짙은 선택 탭을 `PillTabs`로 추출하여 네 종류 홈 위젯과 프리뷰에서 공유합니다.
-   28px 배경 배지와 16px 아이콘, 16px 제목을 `WidgetHeading`으로 추출했습니다. 파랑·초록·주황·보라 색상은 기존 위젯의 클래스와 동일합니다.
-   `/free`는 기존의 제목·메타데이터·태그·본문 요약·공감·댓글이 있는 카드 목록을 유지합니다. `PostCardList`가 그 마크업을 공유하며 카드 전체를 실제 링크로 탐색할 수 있습니다.
-   댓글은 기존의 짙은 원형 작성자 이미지, 아래 날짜, 오른쪽 공감 수, 작성자 아래 본문 구조를 사용합니다.
-   게시판·댓글 패턴의 예제 제목·본문·작성자는 `$lib/api/mock-data`에서 가져옵니다. 패턴은 문서의 프리뷰 영역 안에서만 렌더링합니다.

| 구성요소        | 경로                                | 주요 속성 / 동작                                                                            |
| --------------- | ----------------------------------- | ------------------------------------------------------------------------------------------- |
| Button          | `$lib/components/ui/button`         | `variant`, `size`, `href`, `disabled`, `onclick`, children snippet                          |
| PillTabs        | `$lib/components/ui/pill-tabs`      | `items`, `bind:value`, `label`, `onchange`; 기존 홈의 선택 탭                               |
| WidgetHeading   | `$lib/components/ui/widget-heading` | `title`, `icon`, `tone`, `level`; 기존 위젯의 아이콘 배지와 제목                            |
| PostCardList    | `$lib/components/community`         | `posts`, `now`; 기존 자유게시판 카드 목록, `excerpt`와 `tags` 포함                          |
| Badge           | `$lib/components/ui/badge`          | default / secondary / outline / destructive / brand / info / success / warning; 인라인 span |
| Card            | `$lib/components/ui/card`           | Card / CardHeader / CardTitle / CardDescription / CardContent / CardFooter / CardAction     |
| Input           | `$lib/components/ui/input`          | `bind:value`, `ref`, 네이티브 input 속성, `aria-invalid`                                    |
| Textarea        | `$lib/components/ui/textarea`       | `bind:value`, `ref`, `maxlength`, 네이티브 textarea 속성                                    |
| Avatar          | `$lib/components/ui/avatar`         | `name`, `src`, `size` (sm / md / lg); 이미지 실패 시 첫 글자 표시                           |
| Alert           | `$lib/components/ui/alert`          | `title`, `variant` (info / success / warning / destructive), children snippet               |
| EmptyState      | `$lib/components/ui/empty-state`    | `title`, `description`, children snippet으로 행동 추가                                      |
| Skeleton        | `$lib/components/ui/skeleton`       | `class`로 로딩 영역 크기 지정                                                               |
| Pagination      | `$lib/components/ui/pagination`     | `page`, `totalPages`, `onpagechange`, `hrefForPage`, `label`                                |
| PostList        | `$lib/components/community`         | `posts: BoardPost[]`, `density`, `loading`, `now`, 빈 상태 메시지                           |
| BoardToolbar    | `$lib/components/community`         | `bind:query`, `bind:category`, `bind:sort`, `categories`, `onsearch`                        |
| CommentThread   | `$lib/components/community`         | `comments: CommunityComment[]`, `onreply`, `onlike`, `likedIds`, `now`                      |
| CommentComposer | `$lib/components/community`         | `bind:value`, `replyTo`, `onsubmit`, `oncancel`, `disabled`, `submitting`, `maxLength`      |

### 게시판 데이터

```ts
import type { BoardPost } from '$lib/components/community';

const posts: BoardPost[] = [
    {
        id: '1',
        title: '오늘의 작은 이야기',
        href: '/free/1',
        author: '산책하는곰',
        category: '일상',
        createdAt: '2026-10-04T09:00:00+09:00',
        views: 124,
        comments: 12,
        likes: 8,
        isNotice: false,
        isNew: true,
        hasImages: false
    }
];
```

PostList는 실제 링크로 키보드 탐색과 새 탭 열기를 지원합니다. 목록 너비가 48rem 미만이면 메타데이터를 제목 아래로 배치하며, 긴 제목과 닉네임은 말줄임 처리합니다. 명시한 `density`가 우선하며 생략하면 영역의 `compact`는 촘촘하게, `default`와 `comfortable`은 여유롭게 표시합니다. 모든 행은 최소 44px 높이를 유지합니다. 페이지 이동에 URL이 필요하면 `hrefForPage`를 전달하고, 상태 기반 예제에서는 `onpagechange`를 사용합니다.

검색·분류·정렬과 목록 전환은 디자인시스템의 프리뷰에서 예제 데이터에 적용됩니다. `/free`는 카드 목록과 로컬 데이터 페이지 이동을 사용합니다. 전체 게시판 검색을 연결할 때에는 서버 API와 라우트의 URL 검색 매개변수를 함께 확장해야 합니다.

### 댓글 데이터와 상태

```ts
import type { CommunityComment } from '$lib/components/community';

const comments: CommunityComment[] = [
    {
        id: '1',
        author: '산책하는곰',
        content: '반갑습니다!',
        createdAt: '2026-10-04T09:00:00+09:00',
        likes: 2,
        depth: 0,
        isAuthor: false,
        deleted: false
    }
];
```

CommentThread는 부모 댓글 다음에 답글이 배치된 평탄한 배열을 받습니다. 깊이는 최대 두 단계의 시각적 여백으로 제한하여 모바일 본문이 지나치게 좁아지지 않도록 합니다. 실제 부모 관계 구성과 저장은 사용하는 화면의 책임입니다. `deleted`는 삭제 안내만 표시하고 작성자·본문·액션은 숨깁니다. `onreply`·`onlike`를 생략하면 읽기 전용으로 표시합니다.

CommentComposer는 공백만 있는 입력을 차단하며 `onsubmit`에 양끝 공백을 제거한 문자열을 전달합니다. 저장 성공 후 `value` 초기화, 실패 안내, 비동기 저장 중 `submitting` 설정은 상위 화면이 담당합니다. 프리뷰는 로컬 상태만 바꾸고 실제 작성·공감 API를 호출하지 않습니다.

### 테마와 접근성

-   `setTheme('light' | 'dark' | 'system')`와 `theme`는 `$lib/stores/theme.svelte`에서 가져옵니다. `quilt-theme`에 저장하며 시스템 테마 변경과 다른 탭의 저장소 변경을 반영합니다.
-   `brand`는 기존 Dusty 색과 `subtle`, `info`·`success`·`warning`은 홈의 파랑·초록·주황 배지 색상을 참조합니다. 새로운 청록 브랜드 팔레트를 만들지 않습니다. `destructive-foreground`는 오류 버튼과 배지의 글자색입니다.
-   한글 문서의 언어는 `ko`입니다. 입력은 명시적 label과 오류 설명, 활성 페이지는 `aria-current`, 선택 버튼은 `aria-pressed`를 사용합니다.
-   상대 날짜와 숫자 표기는 `$lib/community/format`으로 통일합니다. 날짜는 오래되었거나 미래일 때 한국 시간의 실제 날짜를 표시합니다.
-   모든 전역 포커스는 보이는 외곽선을 사용하며, `prefers-reduced-motion`을 존중합니다. 폰트의 가변 굵기를 400으로 강제하지 않아 실제 `font-weight`가 적용됩니다.

### 현재 색상 토큰과 아이콘

[app.css](../apps/web/src/app.css)의 `--neutral-50`부터 `--neutral-950`은 고정된 Dusty 팔레트를 참조합니다. `.dark`에서는 같은 팔레트에서 역할별로 다른 값을 선택합니다. 테마에 따라 색이 바뀌어야 하는 요소에는 역할별 토큰을 사용합니다.

| 토큰                    | 라이트 값 | 용도                      |
| ----------------------- | --------- | ------------------------- |
| `canvas`                | Dusty 100 | 커뮤니티 전체 바탕        |
| `background`, `surface` | Neutral 0 | 읽기 영역과 문서 본문     |
| `chrome`                | Dusty 50  | 탑·사이드 내비게이션 바탕 |
| `primary`               | Dusty 800 | 기본 버튼과 선택 탭       |
| `foreground`            | Dusty 900 | 본문                      |
| `muted-foreground`      | Dusty 600 | 보조 문구와 입력 안내     |
| `border`, `input`       | Dusty 200 | 구분선과 입력 테두리      |

아이콘은 `@lucide/svelte`에서 가져옵니다. 예를 들어 `@lucide/svelte/icons/info`는 Alert의 정보 안내에 사용합니다.

### 반응형 예제

좁은 화면에서는 예제 카드를 한 열로 표시합니다. 1024px부터 230px 왼쪽 목차와 본문을 함께 표시하고 1280px부터 본문 안에서 일부 예제를 두 열로 배치합니다. 문서 컨테이너의 최대 너비는 1440px입니다. 커뮤니티 홈은 별도 위젯 패널을 사용하는 예제입니다.
