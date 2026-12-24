<script lang="ts">
    import { resolve } from '$app/paths';
    import Heart from '@lucide/svelte/icons/heart';
    import Copy from '@lucide/svelte/icons/copy';
    import { Card, CardHeader, CardContent } from '$lib/components/ui/card';
    import { PillTabs } from '$lib/components/ui/pill-tabs';
    import { Button, type ButtonVariant } from '$lib/components/ui/button';
    import { Badge, type BadgeVariant } from '$lib/components/ui/badge';
    import { NeoKeyButton } from '$lib/components/ui/neo-key-button';
    import { Input } from '$lib/components/ui/input';
    import { Textarea } from '$lib/components/ui/textarea';
    import { Avatar } from '$lib/components/ui/avatar';
    import { Alert } from '$lib/components/ui/alert';
    import { EmptyState } from '$lib/components/ui/empty-state';
    import { Skeleton } from '$lib/components/ui/skeleton';
    import { Pagination } from '$lib/components/ui/pagination';
    import ThemePreview from '$lib/components/design-system/theme-preview.svelte';
    import BoardPreview from '$lib/components/design-system/board-preview.svelte';
    import CommentPreview from '$lib/components/design-system/comment-preview.svelte';
    import ExampleSection from '$lib/components/design-system/example-section.svelte';
    import Specimen from '$lib/components/design-system/specimen.svelte';
    import { theme, setTheme, type ThemePreference } from '$lib/stores/theme.svelte';

    let title = $state('');
    let body = $state('');
    let submitted = $state(false);
    let formMessage = $state('');
    let liked = $state(false);
    let sampleTab = $state('new');
    let samplePage = $state(6);
    let copyMessage = $state('');
    let titleInvalid = $derived(submitted && !title.trim());
    const themeUsage =
        '<section data-mode="dark" data-palette="olive" data-density="compact">\n    <Button variant="brand">전체 글 보기</Button>\n</section>';
    const typographyUsage =
        '<h1 class="text-quilt-page font-bold">페이지 제목</h1>\n<h2 class="text-quilt-section font-semibold">섹션 제목</h2>\n<p class="text-sm">본문</p>\n<p class="text-secondary-foreground text-xs">보조 정보</p>';
    const layoutUsage =
        '컨테이너: 최대 1440px\n탑 네비게이션: 64px / 모바일 48px\n사이드 네비게이션: 230px / 1024px 미만에서 드로워\n본문: 나머지 너비 사용\n카드: rounded-xl / 버튼과 탭: rounded-md\n\n<Header surface="chrome" persistent />\n<aside class="navigation-surface">...</aside>\n\n--chrome: 탑·사이드 네비게이션의 공통 바탕\n--chrome-tint: 공통 반투명 바탕\n--chrome-edge: 가장자리의 옅은 광택\n--chrome-blur: 배경 블러';
    const neutralShades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
    const themes: { id: ThemePreference; label: string }[] = [
        { id: 'light', label: '라이트' },
        { id: 'dark', label: '다크' },
        { id: 'system', label: '시스템' }
    ];
    const tokens = [
        { token: '--surface', name: 'Surface', usage: '밝은 메인 영역' },
        { token: '--chrome', name: 'Chrome', usage: '탑 · 사이드 네비게이션' },
        { token: '--card', name: 'Card', usage: '카드 · 프리뷰 영역' },
        { token: '--subtle-color', name: 'Subtle', usage: '보조 배경 · 코드 영역' },
        { token: '--primary', name: 'Primary', usage: '주요 버튼 · 선택 상태' },
        { token: '--border', name: 'Border', usage: '구분선 · 외곽선' }
    ];
    const buttonVariants: { variant: ButtonVariant; label: string }[] = [
        { variant: 'default', label: '기본' },
        { variant: 'brand', label: '강조' },
        { variant: 'outline', label: '외곽선' },
        { variant: 'secondary', label: '보조' },
        { variant: 'ghost', label: '고스트' },
        { variant: 'destructive', label: '삭제' },
        { variant: 'link', label: '링크' }
    ];
    const badgeVariants: { variant: BadgeVariant; label: string }[] = [
        { variant: 'default', label: '공지' },
        { variant: 'secondary', label: '분류' },
        { variant: 'outline', label: '태그' },
        { variant: 'info', label: '정보' },
        { variant: 'success', label: '완료' },
        { variant: 'warning', label: '주의' },
        { variant: 'destructive', label: '오류' },
        { variant: 'brand', label: '강조' }
    ];
    async function copyToken(token: string) {
        try {
            await navigator.clipboard.writeText(`var(${token})`);
            copyMessage = `${token} 복사됨`;
        } catch {
            copyMessage = `var(${token})`;
        }
    }
    function validate() {
        submitted = true;
        formMessage = title.trim() ? '입력값을 확인했어요. 프리뷰 예제입니다.' : '';
    }
</script>

<svelte:head>
    <meta
        name="description"
        content="Quilt 디자인시스템. 색상, 타이포그래피, UI 컴포넌트와 한국형 커뮤니티 패턴의 사용법."
    />
</svelte:head>

<div id="design-system" class="space-y-10 pb-10">
    <section id="overview" class="scroll-mt-24 space-y-4">
        <p class="text-secondary-foreground text-xs font-medium">Quilt / 디자인시스템</p>
        <div class="flex flex-wrap items-center justify-between gap-4">
            <h1 class="text-quilt-page font-bold tracking-tight">디자인시스템</h1>
            <div
                role="group"
                aria-label="테마 선택"
                class="border-border bg-card flex rounded-md border p-1"
            >
                {#each themes as item (item.id)}
                    <button
                        type="button"
                        aria-label={`${item.label} 테마`}
                        aria-pressed={theme.preference === item.id}
                        class="min-h-8 rounded-md px-3 text-xs font-medium transition-colors {theme.preference ===
                        item.id
                            ? 'bg-primary text-primary-foreground'
                            : 'text-secondary-foreground hover:bg-muted'}"
                        onclick={() => setTheme(item.id)}>{item.label}</button
                    >
                {/each}
            </div>
        </div>
        <p class="text-secondary-foreground max-w-2xl text-sm leading-relaxed">
            Quilt의 색상과 형태를 바탕으로 만든 UI 라이브러리입니다. 기본 스타일부터 컴포넌트의
            상태와 사용법, 게시판과 댓글의 조합까지 확인할 수 있습니다.
        </p>
    </section>

    <section id="examples" class="flex scroll-mt-24 flex-wrap items-center justify-between gap-4">
        <h2 class="text-quilt-section">대시보드 예제</h2>
        <div class="flex flex-wrap gap-2">
            <Button variant="outline" href={resolve('/design-system/examples/design-lab')}
                >Design Lab 열기</Button
            >
            <Button href={resolve('/design-system/examples/overview')}>Overview 열기</Button>
        </div>
    </section>

    <ExampleSection
        id="foundations"
        number="01"
        title="스타일"
        description="기본 뉴트럴은 Dusty입니다. Wanted Sans, 카드와 탭의 형태를 공통 기준으로 사용합니다."
    >
        <Card class="gap-3 bg-transparent py-2 shadow-none">
            <CardHeader class="px-0"
                ><h3 class="text-base font-semibold">색상 토큰</h3>
                <p class="text-secondary-foreground text-xs">
                    색상을 선택하면 CSS 변수를 복사합니다. 현재 테마에 따라 값이 바뀝니다.
                </p></CardHeader
            >
            <CardContent class="px-0">
                <div class="mb-6 space-y-3">
                    <p class="text-sm font-medium">기본 뉴트럴 · Dusty</p>
                    <div class="grid grid-cols-6 gap-2 sm:grid-cols-11">
                        {#each neutralShades as shade (shade)}
                            <button
                                type="button"
                                aria-label={`Dusty ${shade} 뉴트럴 토큰 복사`}
                                class="min-w-0 space-y-1.5 rounded-md text-center"
                                onclick={() => copyToken(`--neutral-${shade}`)}
                            >
                                <span
                                    class="border-border/50 block h-10 rounded-md border"
                                    style:background-color={`var(--neutral-${shade})`}
                                ></span>
                                <span class="text-secondary-foreground block text-[11px]"
                                    >{shade}</span
                                >
                            </button>
                        {/each}
                    </div>
                    <p class="text-secondary-foreground text-xs leading-relaxed">
                        글자·바탕·테두리·기본 버튼은 이 스케일을 공유합니다. 아래 토큰은 각 색상의
                        역할을 정의합니다.
                    </p>
                </div>
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {#each tokens as color (color.token)}
                        <button
                            type="button"
                            aria-label={`${color.name} 색상 토큰 복사`}
                            class="border-border/60 overflow-hidden rounded-lg border text-left"
                            onclick={() => copyToken(color.token)}
                        >
                            <span
                                class="border-border/50 block h-16 border-b"
                                style:background-color={`var(${color.token})`}
                            ></span>
                            <span class="block p-3">
                                <span
                                    class="flex items-center justify-between text-sm font-semibold"
                                    >{color.name}<Copy
                                        class="text-secondary-foreground size-3.5"
                                    /></span
                                >
                                <code class="text-secondary-foreground mt-1 block text-[11px]"
                                    >{color.token}</code
                                >
                                <span class="text-secondary-foreground mt-2 block text-xs"
                                    >{color.usage}</span
                                >
                            </span>
                        </button>
                    {/each}
                </div>
                <p role="status" class="text-secondary-foreground mt-2 min-h-4 text-xs">
                    {copyMessage}
                </p>
            </CardContent>
        </Card>
        <Specimen
            id="themes"
            title="테마 비교"
            name="Theme"
            description="같은 게시글을 놓고 두 화면의 색상과 간격을 각각 조절해 보세요."
            usage={themeUsage}
        >
            <div class="grid items-start gap-5 xl:grid-cols-2">
                <ThemePreview
                    label="첫 번째 미리보기"
                    mode="light"
                    palette="dusty"
                    density="default"
                />
                <ThemePreview
                    label="두 번째 미리보기"
                    mode="dark"
                    palette="olive"
                    density="compact"
                />
            </div>
        </Specimen>
        <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Specimen
                id="typography"
                title="타이포그래피"
                name="Wanted Sans"
                description="제목, 본문, 보조 정보의 위계를 굵기와 크기로 구분합니다."
                usage={typographyUsage}
            >
                <div class="space-y-4">
                    <div class="flex items-baseline justify-between gap-3">
                        <p class="text-quilt-page font-bold">페이지 제목</p>
                        <span class="text-secondary-foreground text-xs">32 / 700</span>
                    </div>
                    <div class="flex items-baseline justify-between gap-3">
                        <p class="text-quilt-section font-semibold">섹션 제목</p>
                        <span class="text-secondary-foreground text-xs">22 / 600</span>
                    </div>
                    <div class="flex items-baseline justify-between gap-3">
                        <p class="text-quilt-card font-semibold">컴포넌트 제목</p>
                        <span class="text-secondary-foreground text-xs">18 / 600</span>
                    </div>
                    <div class="flex items-baseline justify-between gap-3">
                        <p class="text-sm">읽기 편한 한국어 본문</p>
                        <span class="text-secondary-foreground text-xs">14 / 400</span>
                    </div>
                    <div class="flex items-baseline justify-between gap-3">
                        <p class="text-secondary-foreground text-xs">작성자 · 작성일 · 조회수</p>
                        <span class="text-secondary-foreground text-xs">12 / 400</span>
                    </div>
                </div>
            </Specimen>
            <Specimen
                id="layout"
                title="간격과 레이아웃"
                name="Spacing / Layout"
                description="탑 네비게이션과 사이드 네비게이션을 기준으로 본문 영역을 구성합니다."
                usage={layoutUsage}
            >
                <div class="space-y-5">
                    <div
                        class="border-border overflow-hidden rounded-md border"
                        aria-label="탑 네비게이션, 좌측 네비게이션, 본문으로 구성된 레이아웃 예시"
                    >
                        <div
                            class="bg-chrome border-border/60 border-b px-3 py-2 text-center text-xs"
                        >
                            탑 네비게이션
                        </div>
                        <div class="flex min-h-20">
                            <div
                                class="bg-chrome border-border/60 flex w-1/4 items-center justify-center border-r px-2 text-xs"
                            >
                                사이드<br />네비게이션
                            </div>
                            <div class="bg-surface flex flex-1 items-center justify-center text-xs">
                                컴포넌트 문서 · 프리뷰
                            </div>
                        </div>
                    </div>
                    <div class="flex items-end gap-4">
                        {#each [4, 8, 12, 16, 24] as space (space)}<div
                                class="space-y-1 text-center"
                            >
                                <div
                                    class="bg-primary w-6 rounded-sm"
                                    style:height={`${space}px`}
                                ></div>
                                <span class="text-secondary-foreground text-xs">{space}</span>
                            </div>{/each}
                        <span class="text-secondary-foreground pb-0.5 text-xs">px</span>
                    </div>
                    <p class="text-secondary-foreground text-xs">
                        기본 간격 4px · 카드 간격 16px · 내부 여백 16–24px
                    </p>
                    <p class="text-secondary-foreground text-xs leading-relaxed">
                        탑 바와 사이드 메뉴는 같은 Dusty 바탕과 반투명 블러를 사용합니다. 본문의
                        왼쪽 위 라운딩은 스크롤해도 유지합니다.
                    </p>
                </div>
            </Specimen>
        </div>
    </ExampleSection>

    <ExampleSection
        id="components"
        number="02"
        title="기본 컴포넌트"
        description="컴포넌트의 변형과 상태를 직접 확인하고, 사용법을 펼쳐 코드 예제를 볼 수 있습니다."
    >
        <div class="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
            <Specimen
                title="버튼"
                name="Button"
                description="주요 행동, 보조 행동, 위험한 행동을 구분합니다. 링크는 href를 전달합니다."
                usage={'import { Button } from \'$lib/components/ui/button\';\n\n<Button variant="default" size="sm">등록</Button>\n<Button variant="outline" href="/free">목록으로</Button>\n<Button disabled>등록 중</Button>\n\nvariant: default | outline | secondary | ghost | destructive | link\nsize: default | sm | lg | icon'}
            >
                <div class="space-y-5">
                    <div class="flex flex-wrap items-start gap-x-4 gap-y-3">
                        {#each buttonVariants as item (item.variant)}<div
                                class="space-y-1.5 text-center"
                            >
                                <Button variant={item.variant}>{item.label}</Button>
                                <p class="text-secondary-foreground text-[11px]">{item.variant}</p>
                            </div>{/each}
                    </div>
                    <div class="border-border flex flex-wrap items-center gap-2 border-t pt-4">
                        <Button size="sm">작게</Button><Button>기본</Button><Button size="lg"
                            >크게</Button
                        ><Button disabled>비활성</Button>
                    </div>
                </div>
            </Specimen>
            <Specimen
                id="tabs"
                title="선택 탭"
                name="PillTabs"
                description="같은 영역의 분류를 전환합니다. 선택한 항목은 짙은 배경으로 표시합니다."
                usage={"import { PillTabs } from '$lib/components/ui/pill-tabs';\n\n<PillTabs bind:value label=\"게시글 분류\"\n  items={[{ id: 'all', label: '전체' }, { id: 'tip', label: '정보' }]}\n/>\n\nitems: { id, label, disabled?, hidden? }[]\nvalue: 선택한 id / onchange: 선택 변경 콜백"}
            >
                <div class="space-y-4">
                    <PillTabs
                        bind:value={sampleTab}
                        label="탭 예제"
                        items={[
                            { id: 'new', label: '소식' },
                            { id: 'tip', label: '정보' },
                            { id: 'review', label: '사용기' },
                            { id: 'notice', label: '공지' },
                            { id: 'disabled', label: '비활성', disabled: true }
                        ]}
                    />
                    <p role="status" class="text-secondary-foreground text-xs">
                        선택 값: <code>{sampleTab}</code>
                    </p>
                </div>
            </Specimen>
            <Specimen
                id="identity"
                title="배지와 아바타"
                name="Badge / Avatar"
                description="상태와 분류를 작게 표시하고, 작성자의 이미지나 첫 글자를 보여 줍니다."
                usage={'import { Badge } from \'$lib/components/ui/badge\';\nimport { Avatar } from \'$lib/components/ui/avatar\';\n\n<Badge variant="info">정보</Badge>\n<Avatar name="개발자김철수" size="md" />\n\nBadge variant: default | secondary | outline | info | success | warning | destructive | brand\nAvatar size: sm | md | lg / src: 이미지 URL (선택)'}
            >
                <div class="space-y-5">
                    <div class="flex flex-wrap gap-2">
                        {#each badgeVariants as item (item.variant)}<Badge variant={item.variant}
                                >{item.label}</Badge
                            >{/each}
                    </div>
                    <div class="flex flex-wrap items-center gap-3">
                        <Avatar name="개발자김철수" size="sm" /><Avatar
                            name="개발자김철수"
                        /><Avatar name="개발자김철수" size="lg" />
                        <div>
                            <p class="text-sm font-medium">개발자김철수</p>
                            <p class="text-secondary-foreground text-xs">게시글 · 댓글 작성자</p>
                        </div>
                    </div>
                </div>
            </Specimen>
            <Specimen
                id="reaction"
                title="공감 버튼"
                name="NeoKeyButton"
                description="게시글 본문에 사용하는 입체 버튼입니다. 눌러 선택 상태를 확인해 보세요."
                usage={'import { NeoKeyButton } from \'$lib/components/ui/neo-key-button\';\n\n<NeoKeyButton bind:liked size="sm"\n  aria-label="본문 공감" aria-pressed={liked}>\n  <Heart />\n</NeoKeyButton>\n\nsize: sm | md | lg / liked: 선택 상태'}
            >
                <div class="flex items-center gap-5 pt-3">
                    <div class="border-border flex w-fit items-center rounded-[7px] border">
                        <NeoKeyButton
                            bind:liked
                            size="sm"
                            class="text-dusty-700 justify-start"
                            aria-label="본문 공감"
                            aria-pressed={liked}
                            ><Heart
                                class={`!size-6 ${liked ? 'fill-red-500 text-red-500' : 'dark:text-dusty-400'}`}
                            /></NeoKeyButton
                        ><span class="px-4 text-sm font-semibold">{liked ? 25 : 24}</span>
                    </div>
                    <span class="text-secondary-foreground text-xs"
                        >{liked ? '공감한 상태' : '기본 상태'}</span
                    >
                </div>
            </Specimen>
        </div>
        <Specimen
            id="inputs"
            title="입력 필드"
            name="Input / Textarea"
            description="라벨과 설명을 함께 표시합니다. 빈 제목을 제출하면 오류 상태를 확인할 수 있습니다."
            usage={'import { Input } from \'$lib/components/ui/input\';\nimport { Textarea } from \'$lib/components/ui/textarea\';\n\n<label for="title">제목</label>\n<Input id="title" bind:value={title} required\n  aria-invalid={invalid} aria-describedby="title-help" />\n<p id="title-help">제목을 입력해 주세요.</p>\n<Textarea bind:value={body} />\n\n표준 HTML 속성 지원: disabled, required, maxlength 등'}
        >
            <div class="grid gap-6 xl:grid-cols-2">
                <form
                    class="space-y-3"
                    novalidate
                    onsubmit={(event) => {
                        event.preventDefault();
                        validate();
                    }}
                >
                    <div class="space-y-1.5">
                        <label for="sample-title" class="text-sm font-medium">제목 *</label><Input
                            id="sample-title"
                            bind:value={title}
                            required
                            aria-invalid={titleInvalid}
                            aria-describedby="title-help"
                            placeholder="제목을 입력해 주세요"
                        />
                        <p
                            id="title-help"
                            class={titleInvalid
                                ? 'text-destructive text-xs'
                                : 'text-secondary-foreground text-xs'}
                        >
                            {titleInvalid
                                ? '제목을 입력해 주세요.'
                                : '게시글 제목 입력 예제입니다.'}
                        </p>
                    </div>
                    <div class="space-y-1.5">
                        <label for="sample-body" class="text-sm font-medium">내용</label><Textarea
                            id="sample-body"
                            bind:value={body}
                            placeholder="내용을 입력해 주세요"
                        />
                    </div>
                    <Button type="submit">입력 확인</Button>{#if formMessage}<Alert
                            variant="success"
                            title={formMessage}
                        />{/if}
                </form>
                <div class="space-y-5">
                    <div class="space-y-1.5">
                        <label for="sample-disabled" class="text-sm font-medium">비활성</label
                        ><Input id="sample-disabled" disabled value="수정할 수 없는 입력" />
                    </div>
                    <div class="space-y-1.5">
                        <label for="sample-error" class="text-sm font-medium">오류 상태</label
                        ><Input
                            id="sample-error"
                            value=""
                            aria-invalid="true"
                            aria-describedby="sample-error-help"
                            placeholder="입력값을 확인해 주세요"
                        />
                        <p id="sample-error-help" class="text-destructive text-xs">
                            필수 항목입니다.
                        </p>
                    </div>
                    <div class="space-y-1.5">
                        <label for="sample-readonly" class="text-sm font-medium">읽기 전용</label
                        ><Input id="sample-readonly" readonly value="작성한 내용을 확인합니다." />
                    </div>
                </div>
            </div>
        </Specimen>
        <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Specimen
                id="feedback"
                title="안내와 상태"
                name="Alert"
                description="정보, 성공, 주의, 오류를 색상과 아이콘으로 함께 전달합니다."
                usage={'import { Alert } from \'$lib/components/ui/alert\';\n\n<Alert variant="success" title="저장되었습니다." />\n\nvariant: info | success | warning | destructive\n오류: role="alert" / 그 외: role="status"'}
            >
                <div class="space-y-2">
                    <Alert title="새로운 소식이 있습니다." /><Alert
                        variant="success"
                        title="저장되었습니다."
                    /><Alert variant="warning" title="변경한 내용을 확인해 주세요." /><Alert
                        variant="destructive"
                        title="데이터를 불러오지 못했습니다."
                    />
                </div>
            </Specimen>
            <Specimen
                id="empty"
                title="빈 상태와 로딩"
                name="EmptyState / Skeleton"
                description="목록이 비어 있는 경우와 데이터를 불러오는 경우를 구분합니다."
                usage={'import { EmptyState } from \'$lib/components/ui/empty-state\';\nimport { Skeleton } from \'$lib/components/ui/skeleton\';\n\n<EmptyState title="게시글이 없습니다." description="다른 분류를 선택해 주세요." />\n<div aria-busy="true" aria-label="불러오는 중">\n  <Skeleton class="h-4 w-2/3" />\n</div>'}
            >
                <EmptyState title="게시글이 없습니다." description="다른 분류를 선택해 주세요." />
                <div
                    aria-label="로딩 예제"
                    aria-busy="true"
                    class="border-border space-y-3 border-t py-4"
                >
                    <Skeleton class="h-4 w-2/3" /><Skeleton class="h-4 w-full" /><Skeleton
                        class="h-4 w-4/5"
                    /><span class="sr-only">불러오는 중</span>
                </div>
            </Specimen>
        </div>
        <Specimen
            id="pagination"
            title="페이지 이동"
            name="Pagination"
            description="현재 페이지, 이전·다음 페이지와 생략 구간을 표시합니다."
            usage={'import { Pagination } from \'$lib/components/ui/pagination\';\n\n<Pagination page={page} totalPages={20}\n  onpagechange={(next) => page = next} />\n\nURL 이동: hrefForPage={(page) => `/free?page=${page}`}\n활성 페이지: aria-current="page"'}
        >
            <div class="space-y-3">
                <Pagination
                    page={samplePage}
                    totalPages={20}
                    label="페이지 이동 예제"
                    onpagechange={(value) => (samplePage = value)}
                />
                <p class="text-secondary-foreground text-center text-xs">
                    {samplePage} / 20 페이지
                </p>
            </div>
        </Specimen>
    </ExampleSection>

    <ExampleSection
        id="boards"
        number="03"
        title="게시판 패턴"
        description="검색, 분류, 정렬, 목록과 페이지 이동을 조합한 예제입니다. 상태 전환은 프리뷰에만 적용됩니다."
    >
        <Specimen
            title="게시판 목록"
            name="BoardToolbar / PostCardList / PostList"
            description="카드 목록과 촘촘한 목록을 전환하고 로딩·빈 목록 상태를 비교할 수 있습니다."
            usage={"import { BoardToolbar, PostCardList, PostList } from '$lib/components/community';\nimport type { BoardPost } from '$lib/components/community';\n\n<BoardToolbar bind:query bind:category bind:sort categories={categories} />\n<PostCardList posts={posts} />\n<PostList posts={posts} density=\"compact\" loading={loading} />\n\nBoardPost: id, title, href, author, createdAt, views, comments, likes\n선택 항목: category, excerpt, tags, isNotice, isNew, hasImages"}
            ><BoardPreview /></Specimen
        >
    </ExampleSection>
    <ExampleSection
        id="comments"
        number="04"
        title="댓글"
        description="작성자, 본문, 공감과 답글 입력을 조합한 예제입니다. 작성한 내용은 새로고침 시 초기화됩니다."
    >
        <Specimen
            title="댓글과 답글"
            name="CommentThread / CommentComposer"
            description="기존 댓글의 작성자와 날짜 배치를 사용합니다. 답글과 공감을 직접 눌러 볼 수 있습니다."
            usage={"import { CommentThread, CommentComposer } from '$lib/components/community';\n\n<CommentThread comments={comments} likedIds={likedIds}\n  onreply={handleReply} onlike={handleLike} />\n<CommentComposer bind:value replyTo={replyTo}\n  onsubmit={saveComment} oncancel={cancelReply} />\n\n작성·공감 콜백을 생략하면 읽기 전용 댓글 표시\n저장 중: submitting / 입력 제한: maxLength"}
            ><CommentPreview /></Specimen
        >
    </ExampleSection>
</div>
