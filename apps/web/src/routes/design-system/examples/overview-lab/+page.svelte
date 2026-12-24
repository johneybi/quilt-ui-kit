<script lang="ts">
    import { resolve } from '$app/paths';
    import { onMount } from 'svelte';
    import { Dialog, Popover } from 'bits-ui';
    import Bell from '@lucide/svelte/icons/bell';
    import Menu from '@lucide/svelte/icons/menu';
    import X from '@lucide/svelte/icons/x';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import TrendingUp from '@lucide/svelte/icons/trending-up';
    import TrendingDown from '@lucide/svelte/icons/trending-down';
    import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
    import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
    import Users from '@lucide/svelte/icons/users';
    import Wallet from '@lucide/svelte/icons/wallet';
    import Check from '@lucide/svelte/icons/check';
    import Sun from '@lucide/svelte/icons/sun';
    import Moon from '@lucide/svelte/icons/moon';
    import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
    import RefreshCw from '@lucide/svelte/icons/refresh-cw';
    import Inbox from '@lucide/svelte/icons/inbox';
    import Receipt from '@lucide/svelte/icons/receipt';
    import ArrowLeft from '@lucide/svelte/icons/arrow-left';

    import wordmark from '$lib/assets/logo.svg';
    import emblem from '$lib/assets/emblem.svg';
    import portrait from '$lib/assets/operator.jpg';
    import { Avatar } from '$lib/components/ui/avatar';
    import { theme } from '$lib/stores/theme.svelte';

    import { page } from '$app/state';
    import { goto } from '$app/navigation';
    import QuiltShell from './quilt-shell.svelte';
    import LabExplorer from './lab-explorer.svelte';
    import { sections, allViews, viewHref, type LabView } from './lab-navigation';
    import StoreOverview from './store-overview.svelte';
    import AnimatedNumber from './animated-number.svelte';
    import SlidingPill from './sliding-pill.svelte';
    import MorphAreaChart from './morph-area-chart.svelte';
    import HealthRing from './health-ring.svelte';
    import RankBars from './rank-bars.svelte';
    import Sparkline from './sparkline.svelte';
    import ActivityFeed from './activity-feed.svelte';
    import {
        formatWon,
        getLabReport,
        navViews,
        periods,
        type KpiTileData,
        type NavViewKey,
        type Period,
        type TodoItem
    } from './lab-data';

    const variants = {
        invelo: 'A · Invelo 리치',
        toss: 'B · Toss 정제',
        quilt: 'C · Quilt'
    };
    type Variant = keyof typeof variants;
    const variantKeys = Object.keys(variants) as Variant[];
    type Density = 'default' | 'compact' | 'comfortable';
    type RightTab = 'activity' | 'todos';
    type OrderFilter = 'all' | 'paid' | 'refund';

    const variant = $derived(
        variantKeys.find((key) => key === page.url.searchParams.get('variant')) ?? 'invelo'
    );
    const view = $derived<LabView>(
        allViews.find((item) => item.key === page.url.searchParams.get('view'))?.key ?? 'overview'
    );
    const isQuilt = $derived(variant === 'quilt');
    let mode = $state<'light' | 'dark'>('light');
    let density = $state<Density>('default');
    let navView = $derived<NavViewKey>(
        isQuilt ? (navViews.find((item) => item.key === view)?.key ?? 'overview') : 'overview'
    );
    let period = $state<Period>('week');
    let rightTab = $state<RightTab>('activity');
    let orderFilter = $state<OrderFilter>('all');
    let revealKey = $state(0);
    let stuck = $state(false);
    let mobileMenuOpen = $state(false);
    let notificationsRead = $state(false);
    let completedTodos = $state<Record<string, boolean>>({});
    let dockOpen = $state(true);
    let toastMessage = $state<string | null>(null);
    let toastTimer: ReturnType<typeof setTimeout> | null = null;

    const report = $derived(getLabReport(period));
    const weekReport = getLabReport('week');
    const notifications = weekReport
        ? weekReport.activity.slice(0, 3).map((item) => ({
              id: item.id,
              text: `${item.name}님 ${item.amount < 0 ? '환불' : '주문'} · ${item.item}`,
              time: item.time,
              isRefund: item.amount < 0
          }))
        : [];

    const navOptions = $derived(
        navViews.map((v) => ({
            id: v.key,
            label: v.label,
            count: v.count
        }))
    );

    const periodOptions = (Object.keys(periods) as Period[]).map((key) => ({
        id: key,
        label: periods[key]
    }));

    const remainingTodos = $derived(
        report ? report.todos.filter((t) => !completedTodos[t.id]).length : 0
    );

    const rightTabOptions = $derived([
        { id: 'activity', label: '최근 활동' },
        { id: 'todos', label: '처리할 일', count: remainingTodos }
    ]);

    const orderFilterOptions = [
        { id: 'all', label: '전체' },
        { id: 'paid', label: '결제 완료' },
        { id: 'refund', label: '환불' }
    ] as const;

    const filteredOrders = $derived.by(() => {
        if (!report) return [];
        if (orderFilter === 'paid') return report.activity.filter((a) => a.amount >= 0);
        if (orderFilter === 'refund') return report.activity.filter((a) => a.amount < 0);
        return report.activity;
    });

    const pageTitle = $derived.by(() => {
        if (navView === 'orders') return '주문 · 환불 관리';
        if (navView === 'customers') return '구매 고객 인사이트';
        if (navView === 'settlement') return '정산 · 매출 상세';
        if (isQuilt) return view === 'tasks' ? '처리할 일' : '스토어 개요';
        return variant === 'invelo' ? '안녕하세요, 지연님' : '매출 현황';
    });

    const densityLabels: Record<Density, string> = {
        compact: '촘촘',
        default: '기본',
        comfortable: '여유'
    };

    function cycleDensity() {
        const order: Density[] = ['default', 'compact', 'comfortable'];
        density = order[(order.indexOf(density) + 1) % order.length];
    }

    function toggleTodo(id: string) {
        completedTodos = { ...completedTodos, [id]: !completedTodos[id] };
    }

    function replayMotion() {
        revealKey += 1;
        if (!isQuilt) showToast('진입 모션과 차트 드로잉을 다시 재생했어요');
    }

    function showToast(message: string) {
        toastMessage = message;
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastMessage = null;
        }, 2400);
    }

    function todoBadgeClass(tone: TodoItem['tone']) {
        if (tone === 'warn') return 'bg-(--lab-warn-soft) text-(--lab-warn)';
        if (tone === 'good') return 'bg-(--lab-good-soft) text-(--lab-good)';
        return 'bg-(--lab-accent-soft) text-(--lab-accent-text)';
    }

    async function copyReport() {
        if (!report) return;
        const summary = [
            report.range,
            ...report.summaryMetrics.map(
                (item) => `${item.label} ${item.value.toLocaleString('ko-KR')}${item.unit}`
            ),
            `${period === 'previous' ? '정산 완료' : '정산 예정'} ${formatWon(report.payoutReady)}`
        ].join('\n');
        try {
            await navigator.clipboard.writeText(summary);
            showToast('정산 리포트를 복사했어요');
        } catch {
            showToast('복사하지 못했어요. 브라우저의 클립보드 권한을 확인해 주세요.');
        }
    }

    function switchVariant(next: Variant) {
        if (variant === next) return;
        void goto('?variant=' + next, { replace: true, reset: false });
        revealKey += 1;
    }

    onMount(() => {
        mode = theme.dark ? 'dark' : 'light';
        const onScroll = () => {
            stuck = window.scrollY > 8;
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (toastTimer) clearTimeout(toastTimer);
        };
    });
</script>

<svelte:head>
    <title
        >{isQuilt ? allViews.find((item) => item.key === view)?.label : 'Overview 시안 랩'} ({variants[
            variant
        ]}) | Quilt</title
    >
</svelte:head>

{#snippet kpiIcon(id: KpiTileData['id'])}
    {#if id === 'payout'}
        <Wallet class="size-[18px]" strokeWidth={1.9} />
    {:else if id === 'orders'}
        <ShoppingBag class="size-[18px]" strokeWidth={1.9} />
    {:else if id === 'customers'}
        <Users class="size-[18px]" strokeWidth={1.9} />
    {:else}
        <RotateCcw class="size-[18px]" strokeWidth={1.9} />
    {/if}
{/snippet}

{#snippet todoList(todos: TodoItem[])}
    <ul class="grid grid-cols-1 gap-1.5">
        {#each todos as todo (todo.id)}
            {@const done = Boolean(completedTodos[todo.id])}
            <li>
                <button
                    type="button"
                    data-todo
                    onclick={() => toggleTodo(todo.id)}
                    aria-pressed={done}
                    class="hover:bg-(--lab-card-2) group flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-all duration-200 active:scale-[0.99]"
                >
                    <span
                        class="grid size-6 shrink-0 place-items-center rounded-full border transition-all duration-200 {done
                            ? 'border-(--lab-accent) bg-(--lab-accent) text-(--lab-accent-ink) scale-100'
                            : 'border-(--lab-line-strong) bg-(--lab-card) group-hover:border-(--lab-accent) text-transparent'}"
                    >
                        <Check class="size-3.5" strokeWidth={2.7} />
                    </span>
                    <span class="min-w-0 flex-1">
                        <span
                            class="block truncate text-[13.5px] font-semibold transition-all duration-200 {done
                                ? 'text-muted-foreground line-through opacity-65'
                                : 'text-foreground'}"
                        >
                            {todo.title}
                        </span>
                        <span class="text-muted-foreground mt-0.5 block truncate text-xs">
                            {todo.meta}
                        </span>
                    </span>
                    <span
                        class="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold transition-opacity {done
                            ? 'bg-(--lab-well) text-muted-foreground opacity-65'
                            : todoBadgeClass(todo.tone)}"
                    >
                        {done ? '완료' : todo.badge}
                    </span>
                </button>
            </li>
        {/each}
    </ul>
{/snippet}

<div
    data-slot="overview-lab"
    class:quilt={isQuilt}
    data-mode={mode}
    data-density={density}
    class="lab-root text-foreground min-h-dvh pb-28 transition-colors duration-300"
>
    <a
        href="#lab-main"
        class="bg-background sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:shadow-lg"
    >
        본문으로 이동
    </a>

    {#snippet actions()}
        <!-- 우측 스퀘어 유틸리티 액션 -->
        <div class="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
            <Popover.Root
                onOpenChange={(open) => {
                    if (open) notificationsRead = true;
                }}
            >
                <Popover.Trigger
                    aria-label="알림"
                    class="lab-sq relative grid size-10 place-items-center rounded-[13px] transition-all duration-200 active:scale-[0.95] sm:size-11 sm:rounded-[14px]"
                >
                    <Bell class="size-[19px]" strokeWidth={1.8} />
                    {#if !notificationsRead && notifications.length > 0}
                        <span
                            class="bg-(--lab-accent) ring-(--lab-card) absolute right-2.5 top-2.5 size-2 rounded-full ring-2"
                        >
                            <span class="sr-only">읽지 않은 알림</span>
                        </span>
                    {/if}
                </Popover.Trigger>
                <Popover.Content
                    align="end"
                    sideOffset={10}
                    class="lab-popover z-40 w-80 max-w-[calc(100vw-2rem)] rounded-[20px] p-4"
                >
                    <div class="mb-3 flex items-center justify-between">
                        <strong class="text-foreground text-sm font-bold">최근 알림</strong>
                        <span class="text-muted-foreground text-xs">오늘</span>
                    </div>
                    <ul class="grid gap-2">
                        {#each notifications as notice (notice.id)}
                            <li
                                class="bg-(--lab-card-2) rounded-xl px-3 py-2.5 text-xs leading-relaxed"
                            >
                                <p class="text-foreground font-medium">{notice.text}</p>
                                <span class="text-muted-foreground mt-1 block text-[11px]"
                                    >{notice.time}</span
                                >
                            </li>
                        {/each}
                    </ul>
                </Popover.Content>
            </Popover.Root>

            <Popover.Root>
                <Popover.Trigger
                    aria-label="계정 메뉴"
                    class="ring-(--lab-card) grid size-10 place-items-center rounded-full ring-2 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.96] sm:size-11"
                    style="box-shadow: var(--lab-shadow)"
                >
                    <Avatar src={portrait} name="김지연" class="size-10 sm:size-11" />
                </Popover.Trigger>
                <Popover.Content
                    align="end"
                    sideOffset={10}
                    class="lab-popover z-40 grid w-64 gap-3 rounded-[20px] p-4 text-sm"
                >
                    <div>
                        <strong class="text-foreground block text-sm font-bold">김지연</strong>
                        <span class="text-muted-foreground text-xs">Quilt 스토어 운영자 · 서울</span
                        >
                    </div>
                    <div
                        class="border-(--lab-line) flex items-center justify-between border-t pt-3"
                    >
                        <span class="text-muted-foreground text-xs font-medium">화면 모드</span>
                        <button
                            type="button"
                            onclick={() => (mode = mode === 'light' ? 'dark' : 'light')}
                            class="bg-(--lab-card-2) text-foreground inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                        >
                            {#if mode === 'light'}
                                <Sun class="size-3.5" /> 라이트
                            {:else}
                                <Moon class="size-3.5" /> 다크
                            {/if}
                        </button>
                    </div>
                    <a
                        href={resolve('/design-system') + '#examples'}
                        class="text-(--lab-accent-text) inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                    >
                        <ArrowLeft class="size-3.5" /> 디자인시스템으로 돌아가기
                    </a>
                </Popover.Content>
            </Popover.Root>
        </div>
    {/snippet}
    {#snippet dashboard()}
        <!-- 페이지 헤더: 한국형 결론 우선 인사/제목 + 기간 슬라이딩 세그먼트 + 프라이머리 CTA -->
        <section class="lab-heading mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-6">
            <div class="min-w-0 flex-1 basis-[300px]">
                <h1
                    class="text-foreground text-2xl font-bold tracking-[-0.03em] sm:text-[32px] sm:leading-[1.15]"
                >
                    {pageTitle}
                </h1>
                <p class="text-muted-foreground mt-1.5 text-[13.5px] leading-relaxed sm:text-sm">
                    {#if report}
                        <span class="text-foreground/85 font-medium">{report.range}</span>
                        {#if !isQuilt}
                            <span class="mx-1.5 opacity-40">·</span>
                            <span>{report.summaryLine}</span>
                        {/if}
                    {:else}
                        2026년 10월 · 이 기간에 기록된 거래 내역이 없어요.
                    {/if}
                </p>
            </div>

            <div class="flex flex-wrap items-center gap-2.5">
                <SlidingPill
                    variant="segmented"
                    ariaLabel="조회 기간 선택"
                    options={periodOptions}
                    value={period}
                    onChange={(id) => (period = id as Period)}
                />
                <button
                    type="button"
                    onclick={copyReport}
                    disabled={!report}
                    title="정산 리포트 복사"
                    class="lab-cta hidden h-10 items-center gap-1.5 rounded-full px-4 text-[13.5px] font-semibold transition-all duration-200 active:scale-[0.96] sm:inline-flex"
                >
                    <Receipt class="size-4" strokeWidth={2} />
                    <span>정산 리포트</span>
                </button>
            </div>
        </section>

        {#if !report}
            <!-- 빈 상태 (10월): 토스 스타일 친절한 빈 상태 + 즉시 복구 -->
            <section
                class="lab-card lab-reveal mx-auto my-8 flex max-w-lg flex-col items-center px-6 py-14 text-center"
            >
                <span
                    class="bg-(--lab-accent-soft) text-(--lab-accent-text) mb-4 grid size-14 place-items-center rounded-2xl"
                >
                    <Inbox class="size-7" strokeWidth={1.7} />
                </span>
                <h2 class="text-foreground text-lg font-bold tracking-tight">
                    10월에는 거래 내역이 없어요
                </h2>
                <p class="text-muted-foreground mt-1.5 text-sm leading-relaxed">
                    스토어가 11월부터 운영을 시작했어요.<br />최근 7일 매출과 주문 흐름을 바로
                    확인해 보세요.
                </p>
                <button
                    type="button"
                    onclick={() => (period = 'week')}
                    class="lab-cta mt-6 inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold transition-all active:scale-[0.96]"
                >
                    최근 7일 매출 보기
                    <ChevronRight class="size-4" />
                </button>
            </section>
        {:else if navView === 'orders'}
            <!-- 주문 서브뷰 -->
            {#key `orders-${revealKey}`}
                <section class="lab-card lab-reveal order-list">
                    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 class="text-[17px] font-bold tracking-tight">
                                주문 및 환불 내역 ({filteredOrders.length}건)
                            </h2>
                            <p class="text-muted-foreground mt-0.5 text-xs">
                                행을 누르면 주문번호와 결제 수단 상세가 펼쳐집니다.
                            </p>
                        </div>
                        <SlidingPill
                            variant="segmented"
                            ariaLabel="주문 상태 필터"
                            options={orderFilterOptions}
                            value={orderFilter}
                            onChange={(id) => (orderFilter = id as OrderFilter)}
                        />
                    </div>
                    <ActivityFeed items={filteredOrders} />
                </section>
            {/key}
        {:else if navView === 'customers'}
            <!-- 고객 서브뷰 -->
            {#key `customers-${revealKey}`}
                <div class="gap-(--lab-gap) grid lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,1fr)]">
                    <section class="lab-card lab-reveal">
                        <div class="mb-4">
                            <h2 class="text-[17px] font-bold tracking-tight">최근 구매 고객</h2>
                            <p class="text-muted-foreground mt-0.5 text-xs">
                                {periods[period]} 기준 활성 구매 고객 {report.customers}명
                            </p>
                        </div>
                        <ul class="grid gap-1">
                            {#each report.activity as row (row.id)}
                                <li
                                    class="hover:bg-(--lab-card-2) flex flex-wrap items-center justify-between gap-3 rounded-2xl px-3 py-3 transition-colors"
                                >
                                    <div class="flex items-center gap-3">
                                        <span
                                            class="bg-(--lab-well) text-foreground grid size-9 place-items-center rounded-full text-xs font-bold"
                                        >
                                            {row.name.slice(0, 1)}
                                        </span>
                                        <div>
                                            <p class="text-foreground text-sm font-semibold">
                                                {row.name}
                                            </p>
                                            <p class="text-muted-foreground text-xs">
                                                {row.item} · {row.method}
                                            </p>
                                        </div>
                                    </div>
                                    <div class="text-right">
                                        <strong class="block text-sm font-bold tabular-nums">
                                            {formatWon(Math.abs(row.amount))}
                                        </strong>
                                        <span class="text-muted-foreground text-xs">{row.time}</span
                                        >
                                    </div>
                                </li>
                            {/each}
                        </ul>
                    </section>
                    <section class="lab-card lab-reveal" style:animation-delay="90ms">
                        <div class="mb-4">
                            <h2 class="text-[17px] font-bold tracking-tight">인기 상품 매출</h2>
                            <p class="text-muted-foreground mt-0.5 text-xs">
                                고객들이 가장 많이 선택한 상품
                            </p>
                        </div>
                        <RankBars rows={report.topProducts} {revealKey} />
                    </section>
                </div>
            {/key}
        {:else if navView === 'settlement'}
            <!-- 정산 서브뷰 -->
            {#key `settlement-${revealKey}`}
                <div class="gap-(--lab-gap) grid lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,1fr)]">
                    <section class="lab-card lab-reveal">
                        <div class="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                            <div>
                                <h2 class="text-[17px] font-bold tracking-tight">
                                    기간별 정산 추이
                                </h2>
                                <p class="text-muted-foreground mt-0.5 text-xs">
                                    총 매출 {formatWon(report.total)} · 정산 예정 {formatWon(
                                        report.payoutReady
                                    )}
                                </p>
                            </div>
                        </div>
                        <MorphAreaChart
                            points={report.points}
                            currentLabel={periods[period]}
                            previousLabel={report.comparison}
                            currentTotal={report.total}
                            previousTotal={report.priorTotal}
                            {revealKey}
                        />
                    </section>
                    <section class="lab-card lab-reveal" style:animation-delay="90ms">
                        <div class="mb-4 flex items-center justify-between">
                            <div>
                                <h2 class="text-[17px] font-bold tracking-tight">
                                    일자별 매출 합계
                                </h2>
                                <p class="text-muted-foreground mt-0.5 text-xs">
                                    {periods[period]} 상세
                                </p>
                            </div>
                            <strong class="text-(--lab-accent-text) text-sm font-bold tabular-nums">
                                {formatWon(report.total)}
                            </strong>
                        </div>
                        <ul class="divide-(--lab-line) divide-y">
                            {#each report.points as point (point.label)}
                                <li
                                    class="flex items-center justify-between py-3 text-sm tabular-nums"
                                >
                                    <span class="text-muted-foreground font-medium"
                                        >{point.label}</span
                                    >
                                    <strong class="text-foreground font-bold"
                                        >{formatWon(point.current)}</strong
                                    >
                                </li>
                            {/each}
                        </ul>
                    </section>
                </div>
            {/key}
        {:else if isQuilt && view === 'tasks'}
            <section class="lab-card">{@render todoList(report.todos)}</section>
        {:else if isQuilt}
            <StoreOverview
                {revealKey}
                {report}
                {period}
                {remainingTodos}
                {todoList}
                openView={(view) => {
                    orderFilter = 'all';
                    void goto(viewHref(view));
                }}
            />
        {:else if variant === 'invelo'}
            <!-- =========================================================
                 시안 A · Invelo 리치 (2:1 히어로 + 4열 리프트 KPI + 3열 하단)
                 ========================================================= -->
            {#key `invelo-${revealKey}`}
                <div class="gap-(--lab-gap) grid">
                    <!-- Row 1: 2:1 비대칭 히어로 -->
                    <div
                        class="gap-(--lab-gap) grid xl:grid-cols-[minmax(0,1.92fr)_minmax(340px,1fr)]"
                    >
                        <!-- 좌측 대형 매출 모핑 차트 카드 -->
                        <section class="lab-card lab-reveal flex flex-col justify-between gap-4">
                            <div class="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <span class="text-muted-foreground text-[13px] font-semibold">
                                        {periods[period]} 총 매출
                                    </span>
                                    <div class="mt-1 flex flex-wrap items-baseline gap-2.5">
                                        <AnimatedNumber
                                            value={report.total}
                                            unit="원"
                                            class="text-foreground text-[30px] font-bold leading-none tracking-[-0.03em] sm:text-[38px]"
                                        />
                                        <span
                                            class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold {report.growth >=
                                            0
                                                ? 'bg-(--lab-accent-soft) text-(--lab-accent-text)'
                                                : 'bg-(--lab-bad-soft) text-(--lab-bad)'}"
                                        >
                                            {#if report.growth >= 0}
                                                <TrendingUp class="size-3.5" strokeWidth={2.3} />
                                            {:else}
                                                <TrendingDown class="size-3.5" strokeWidth={2.3} />
                                            {/if}
                                            {report.growthText}
                                        </span>
                                    </div>
                                    <p class="text-muted-foreground mt-2 text-[13px]">
                                        {report.comparison}
                                        <strong
                                            class="text-foreground/85 font-semibold tabular-nums"
                                            >{formatWon(report.priorTotal)}</strong
                                        >
                                        대비
                                        <strong
                                            class="text-(--lab-accent-text) font-semibold tabular-nums"
                                        >
                                            +{formatWon(
                                                Math.max(0, report.total - report.priorTotal)
                                            )}
                                        </strong>
                                    </p>
                                </div>

                                <span
                                    class="bg-(--lab-card-2) text-muted-foreground inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
                                    style:box-shadow="inset 0 0 0 1px var(--lab-line)"
                                >
                                    <span class="bg-(--lab-good) size-2 rounded-full"></span>
                                    실시간 집계 중
                                </span>
                            </div>

                            <MorphAreaChart
                                points={report.points}
                                currentLabel={periods[period]}
                                previousLabel={report.comparison}
                                currentTotal={report.total}
                                previousTotal={report.priorTotal}
                                height={240}
                                {revealKey}
                            />
                        </section>

                        <!-- 우측 운영 건강도 링 + 바로 처리할 일 -->
                        <section
                            class="lab-card lab-reveal flex flex-col justify-between"
                            style:animation-delay="75ms"
                        >
                            <div>
                                <div class="mb-4 flex items-center justify-between gap-2">
                                    <div>
                                        <h2 class="text-[17px] font-bold tracking-tight">
                                            운영 건강도
                                        </h2>
                                        <p class="text-muted-foreground mt-0.5 text-xs">
                                            배송·환불·결제 지표 종합
                                        </p>
                                    </div>
                                    <span
                                        class="bg-(--lab-good-soft) text-(--lab-good) rounded-full px-2.5 py-1 text-[11px] font-bold"
                                    >
                                        매우 양호
                                    </span>
                                </div>

                                <HealthRing
                                    score={report.healthScore}
                                    parts={report.healthParts}
                                    {revealKey}
                                />
                            </div>

                            <div class="border-(--lab-line) mt-5 border-t pt-4">
                                <div class="mb-2 flex items-center justify-between">
                                    <h3 class="text-foreground text-[13px] font-bold">
                                        지금 처리할 일
                                    </h3>
                                    <span
                                        class="text-muted-foreground text-xs font-semibold tabular-nums"
                                    >
                                        {remainingTodos}건 남음
                                    </span>
                                </div>
                                {@render todoList(report.todos)}
                            </div>
                        </section>
                    </div>

                    <!-- Row 2: 4열 인터랙티브 KPI 타일 (Nurtra 다크 슬랩 1개 + Tostra 아이콘 반전/스파크라인 3개) -->
                    <section
                        aria-label="핵심 지표"
                        class="gap-(--lab-gap) grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
                    >
                        {#each report.kpis as kpi, idx (kpi.id)}
                            <button
                                type="button"
                                onclick={() => {
                                    if (kpi.id === 'payout') navView = 'settlement';
                                    else if (kpi.id === 'orders' || kpi.id === 'refunds')
                                        navView = 'orders';
                                    else navView = 'customers';
                                }}
                                class="lab-tile lab-lift lab-reveal group flex min-h-[154px] flex-col justify-between text-left active:scale-[0.985] {kpi.hero
                                    ? 'lab-tile--slab'
                                    : ''}"
                                style:animation-delay="{130 + idx * 55}ms"
                            >
                                <div class="flex items-center justify-between gap-2">
                                    <span
                                        class="lab-tile-ico grid size-10 place-items-center rounded-full"
                                    >
                                        {@render kpiIcon(kpi.id)}
                                    </span>
                                    <span
                                        class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-bold transition-colors {kpi.hero
                                            ? 'bg-white/12 group-hover:bg-(--lab-accent) text-white'
                                            : kpi.positive
                                              ? 'bg-(--lab-accent-soft) text-(--lab-accent-text)'
                                              : 'bg-(--lab-bad-soft) text-(--lab-bad)'}"
                                    >
                                        {#if kpi.hero}
                                            정산 보기 <ArrowUpRight class="size-3.5" />
                                        {:else}
                                            {kpi.change}
                                        {/if}
                                    </span>
                                </div>

                                <div class="mt-4">
                                    <span
                                        class="block text-[13px] font-medium {kpi.hero
                                            ? 'text-(--lab-panel-muted)'
                                            : 'text-muted-foreground'}"
                                    >
                                        {kpi.label}
                                    </span>
                                    <div class="mt-1.5 flex items-end justify-between gap-2">
                                        <div class="min-w-0">
                                            <AnimatedNumber
                                                value={kpi.value}
                                                unit={kpi.unit}
                                                class="block truncate text-2xl font-bold tracking-[-0.025em] sm:text-[26px]"
                                            />
                                            <span
                                                class="mt-1 block truncate text-xs {kpi.hero
                                                    ? 'text-(--lab-panel-muted)'
                                                    : 'text-muted-foreground'}"
                                            >
                                                {kpi.subtext}
                                            </span>
                                        </div>
                                        <Sparkline
                                            values={kpi.spark}
                                            color={kpi.hero
                                                ? '#68a8ff'
                                                : kpi.id === 'refunds'
                                                  ? 'var(--lab-good)'
                                                  : 'var(--lab-accent)'}
                                        />
                                    </div>
                                </div>
                            </button>
                        {/each}
                    </section>

                    <!-- Row 3: 하단 3열 상세 카드 -->
                    <div class="gap-(--lab-gap) grid md:grid-cols-2 xl:grid-cols-3">
                        <!-- 인기 상품 매출 -->
                        <section class="lab-card lab-reveal" style:animation-delay="240ms">
                            <div class="mb-3 flex items-center justify-between gap-2">
                                <div>
                                    <h2 class="text-[17px] font-bold tracking-tight">
                                        인기 상품 매출
                                    </h2>
                                    <p class="text-muted-foreground mt-0.5 text-xs">
                                        {periods[period]} 상위 4개 상품
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onclick={() => (navView = 'customers')}
                                    class="text-(--lab-accent-text) inline-flex items-center gap-0.5 text-xs font-semibold hover:underline"
                                >
                                    전체 보기 <ChevronRight class="size-3.5" />
                                </button>
                            </div>
                            <RankBars rows={report.topProducts} {revealKey} />
                        </section>

                        <!-- 정산 · 출고 일정 (Invelo 날짜 타일 DNA) -->
                        <section class="lab-card lab-reveal" style:animation-delay="295ms">
                            <div class="mb-3 flex items-center justify-between gap-2">
                                <div>
                                    <h2 class="text-[17px] font-bold tracking-tight">
                                        정산 · 출고 일정
                                    </h2>
                                    <p class="text-muted-foreground mt-0.5 text-xs">
                                        놓치면 안 되는 마감과 입금
                                    </p>
                                </div>
                                <strong class="text-foreground text-sm font-bold tabular-nums">
                                    {formatWon(report.payoutReady)}
                                </strong>
                            </div>
                            <ul class="grid gap-1.5">
                                {#each report.schedule as item (item.id)}
                                    <li
                                        class="hover:bg-(--lab-card-2) -mx-2 flex items-center gap-3 rounded-2xl px-2.5 py-2.5 transition-colors"
                                    >
                                        <span
                                            class="grid size-11 shrink-0 place-content-center place-items-center rounded-[14px] leading-tight {item.urgency ===
                                            'soon'
                                                ? 'bg-(--lab-accent-soft) text-(--lab-accent-text)'
                                                : item.urgency === 'late'
                                                  ? 'bg-(--lab-bad-soft) text-(--lab-bad)'
                                                  : 'bg-(--lab-card-2) text-foreground'}"
                                            style:box-shadow={item.urgency === 'normal'
                                                ? 'inset 0 0 0 1px var(--lab-line)'
                                                : undefined}
                                        >
                                            <b class="text-[13px] font-bold tabular-nums"
                                                >{item.dayValue}</b
                                            >
                                            <small class="text-[10px] font-semibold opacity-75"
                                                >{item.dayUnit}</small
                                            >
                                        </span>
                                        <div class="min-w-0 flex-1">
                                            <p
                                                class="text-foreground truncate text-[13.5px] font-semibold"
                                            >
                                                {item.title}
                                            </p>
                                            <p
                                                class="text-muted-foreground mt-0.5 truncate text-xs"
                                            >
                                                {item.meta}
                                            </p>
                                        </div>
                                        <b class="shrink-0 text-[13px] font-bold tabular-nums">
                                            {formatWon(item.amount)}
                                        </b>
                                    </li>
                                {/each}
                            </ul>
                        </section>

                        <!-- 최근 활동 아코디언 -->
                        <section
                            class="lab-card lab-reveal md:col-span-2 xl:col-span-1"
                            style:animation-delay="350ms"
                        >
                            <div class="mb-3 flex items-center justify-between gap-2">
                                <div>
                                    <h2 class="text-[17px] font-bold tracking-tight">
                                        최근 주문 · 환불
                                    </h2>
                                    <p class="text-muted-foreground mt-0.5 text-xs">
                                        항목을 눌러 상세 내역 확인
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onclick={() => (navView = 'orders')}
                                    class="text-(--lab-accent-text) inline-flex items-center gap-0.5 text-xs font-semibold hover:underline"
                                >
                                    전체 보기 <ChevronRight class="size-3.5" />
                                </button>
                            </div>
                            <ActivityFeed items={report.activity.slice(0, 5)} />
                        </section>
                    </div>
                </div>
            {/key}
        {:else}
            <!-- =========================================================
                 시안 B · Toss 정제 (단일 요약 카드 + 집중 2열 + 인사이트)
                 ========================================================= -->
            {#key `toss-${revealKey}`}
                <div class="gap-(--lab-gap) grid">
                    <!-- Row 1: Accord 절제 + Toss 호흡을 결합한 단일 통합 요약 카드 -->
                    <section class="lab-card lab-reveal rounded-[24px]!">
                        <dl
                            aria-label="핵심 매출 지표"
                            class="grid grid-cols-1 gap-y-5 sm:grid-cols-2 lg:grid-cols-[1.28fr_1fr_1fr_1fr]"
                        >
                            {#each report.summaryMetrics as metric, idx (metric.id)}
                                <div
                                    class="hover:bg-(--lab-card-2) lg:not-first:border-l lg:not-first:border-(--lab-line) group -mx-2 rounded-2xl px-3 py-1.5 transition-colors lg:mx-0 lg:rounded-none lg:px-6 lg:first:pl-1 lg:last:pr-1 lg:hover:bg-transparent"
                                >
                                    <dt
                                        class="text-muted-foreground flex items-center justify-between text-[13.5px] font-semibold"
                                    >
                                        <span>{metric.label}</span>
                                        <span
                                            class="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold {metric.positive
                                                ? idx === 3
                                                    ? 'bg-(--lab-good-soft) text-(--lab-good)'
                                                    : 'bg-(--lab-accent-soft) text-(--lab-accent-text)'
                                                : 'bg-(--lab-bad-soft) text-(--lab-bad)'}"
                                        >
                                            {metric.change}
                                        </span>
                                    </dt>
                                    <dd class="mt-2">
                                        <AnimatedNumber
                                            value={metric.value}
                                            unit={metric.unit}
                                            class="text-foreground block text-[26px] font-bold leading-tight tracking-[-0.03em] sm:text-[30px]"
                                        />
                                    </dd>
                                    <dd class="text-muted-foreground mt-1.5 text-xs font-medium">
                                        {metric.subtext}
                                    </dd>
                                </div>
                            {/each}
                        </dl>
                    </section>

                    <!-- Row 2: 집중 2열 (좌 매출 추이 모핑 차트 / 우 최근 활동·할 일 슬라이딩 탭) -->
                    <div
                        class="gap-(--lab-gap) grid lg:grid-cols-[minmax(0,1.58fr)_minmax(360px,1fr)]"
                    >
                        <section
                            class="lab-card lab-reveal rounded-[24px]! flex flex-col justify-between gap-4"
                            style:animation-delay="85ms"
                        >
                            <div class="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h2 class="text-foreground text-lg font-bold tracking-tight">
                                        매출 추이
                                    </h2>
                                    <p class="text-muted-foreground mt-1 text-[13.5px]">
                                        {report.comparison}보다
                                        <strong
                                            class="text-(--lab-accent-text) font-bold tabular-nums"
                                        >
                                            {formatWon(
                                                Math.max(0, report.total - report.priorTotal)
                                            )}
                                        </strong>
                                        더 판매됐어요
                                    </p>
                                </div>
                                <span
                                    class="bg-(--lab-accent-soft) text-(--lab-accent-text) inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold"
                                >
                                    <TrendingUp class="size-3.5" />
                                    {report.growthText}
                                </span>
                            </div>

                            <MorphAreaChart
                                points={report.points}
                                currentLabel={periods[period]}
                                previousLabel={report.comparison}
                                currentTotal={report.total}
                                previousTotal={report.priorTotal}
                                height={258}
                                {revealKey}
                            />
                        </section>

                        <section
                            class="lab-card lab-reveal rounded-[24px]! flex flex-col"
                            style:animation-delay="150ms"
                        >
                            <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <SlidingPill
                                    variant="segmented"
                                    ariaLabel="활동 및 할 일 전환"
                                    options={rightTabOptions}
                                    value={rightTab}
                                    onChange={(id) => (rightTab = id as RightTab)}
                                />
                                {#if rightTab === 'activity'}
                                    <button
                                        type="button"
                                        onclick={() => (navView = 'orders')}
                                        class="text-(--lab-accent-text) inline-flex items-center gap-0.5 text-xs font-semibold hover:underline"
                                    >
                                        전체 보기 <ChevronRight class="size-3.5" />
                                    </button>
                                {/if}
                            </div>

                            {#if rightTab === 'activity'}
                                <ActivityFeed items={report.activity.slice(0, 5)} />
                            {:else}
                                {@render todoList(report.todos)}
                            {/if}
                        </section>
                    </div>

                    <!-- Row 3: 하단 2열 인사이트 -->
                    <div class="gap-(--lab-gap) grid md:grid-cols-2">
                        <section
                            class="lab-card lab-reveal rounded-[24px]!"
                            style:animation-delay="210ms"
                        >
                            <div class="mb-3 flex items-center justify-between">
                                <div>
                                    <h2 class="text-[17px] font-bold tracking-tight">
                                        인기 상품 매출 TOP 4
                                    </h2>
                                    <p class="text-muted-foreground mt-0.5 text-xs">
                                        {periods[period]} 판매 비중 기준
                                    </p>
                                </div>
                            </div>
                            <RankBars rows={report.topProducts} {revealKey} />
                        </section>

                        <section
                            class="lab-card lab-reveal rounded-[24px]! flex flex-col justify-between gap-5"
                            style:animation-delay="265ms"
                        >
                            <div>
                                <div class="mb-4 flex items-center justify-between">
                                    <div>
                                        <h2 class="text-[17px] font-bold tracking-tight">
                                            스토어 운영 건강도
                                        </h2>
                                        <p class="text-muted-foreground mt-0.5 text-xs">
                                            정시 발송·배송 속도·환불 지표
                                        </p>
                                    </div>
                                    <span
                                        class="bg-(--lab-good-soft) text-(--lab-good) rounded-full px-2.5 py-1 text-[11px] font-bold"
                                    >
                                        안정적
                                    </span>
                                </div>
                                <HealthRing
                                    score={report.healthScore}
                                    parts={report.healthParts}
                                    compact
                                    {revealKey}
                                />
                            </div>

                            <button
                                type="button"
                                onclick={() => (navView = 'settlement')}
                                class="bg-(--lab-card-2) hover:bg-(--lab-accent-soft) group flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition-all duration-200 active:scale-[0.99]"
                                style:box-shadow="inset 0 0 0 1px var(--lab-line)"
                            >
                                <div>
                                    <span class="text-muted-foreground block text-xs font-medium">
                                        내일 오전 정산 입금 예정
                                    </span>
                                    <strong
                                        class="text-foreground mt-0.5 block text-base font-bold tabular-nums"
                                    >
                                        {formatWon(report.payoutReady)}
                                    </strong>
                                </div>
                                <span
                                    class="bg-(--lab-card) text-(--lab-accent-text) shadow-xs inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-transform group-hover:translate-x-0.5"
                                >
                                    내역 확인 <ChevronRight class="size-3.5" />
                                </span>
                            </button>
                        </section>
                    </div>
                </div>
            {/key}
        {/if}
    {/snippet}
    {#if isQuilt}
        <QuiltShell {view} {mode} {remainingTodos} {actions} replay={revealKey}>
            {#if sections[0].items.some((item) => item.key === view)}
                {@render dashboard()}
            {:else}
                <LabExplorer {view} />
            {/if}
        </QuiltShell>
    {:else}
        <!-- Invelo 시그니처 상단 쉘 + Quilt 브랜드 + 다크 캡슐 슬라이딩 네비 -->
        <header
            class="lab-topbar sticky top-0 z-30 transition-colors duration-200"
            class:is-stuck={stuck}
        >
            <div
                class="lab-bar-inner mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:h-20 sm:px-7"
            >
                <!-- 모바일 드로워 트리거 -->
                <Dialog.Root bind:open={mobileMenuOpen}>
                    <Dialog.Trigger
                        aria-label="메뉴 열기"
                        class="lab-sq grid size-10 place-items-center rounded-xl lg:hidden"
                    >
                        <Menu class="size-5" />
                    </Dialog.Trigger>
                    <Dialog.Overlay class="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
                    <Dialog.Content
                        class="lab-drawer fixed inset-y-0 left-0 z-50 flex w-72 max-w-[88vw] flex-col p-5 shadow-2xl"
                    >
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-2">
                                <img
                                    src={emblem}
                                    alt=""
                                    class="size-6 {mode === 'dark' ? 'brightness-0 invert' : ''}"
                                />
                                <Dialog.Title class="text-base font-bold">Quilt 스토어</Dialog.Title
                                >
                            </div>
                            <Dialog.Close
                                aria-label="메뉴 닫기"
                                class="hover:bg-(--lab-card-2) grid size-9 place-items-center rounded-xl"
                            >
                                <X class="size-5" />
                            </Dialog.Close>
                        </div>
                        <nav class="mt-6 grid gap-1.5" aria-label="모바일 탐색">
                            {#each navViews as item (item.key)}
                                {@const active = navView === item.key}
                                <button
                                    type="button"
                                    onclick={() => {
                                        navView = item.key;
                                        mobileMenuOpen = false;
                                    }}
                                    class="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition-colors {active
                                        ? 'bg-(--lab-accent) text-(--lab-accent-ink)'
                                        : 'text-foreground hover:bg-(--lab-card-2)'}"
                                >
                                    <span>{item.label}</span>
                                    {#if item.count > 0}
                                        <span
                                            class="rounded-full px-2 py-0.5 text-xs font-bold tabular-nums {active
                                                ? 'text-(--lab-accent-ink) bg-black/15'
                                                : 'bg-(--lab-well) text-muted-foreground'}"
                                        >
                                            {item.count}
                                        </span>
                                    {/if}
                                </button>
                            {/each}
                        </nav>
                        <div class="border-(--lab-line) mt-auto border-t pt-4">
                            <a
                                href={resolve('/design-system') + '#examples'}
                                class="text-(--lab-accent-text) inline-flex items-center gap-1.5 text-xs font-semibold"
                            >
                                <ArrowLeft class="size-3.5" /> 디자인시스템으로 돌아가기
                            </a>
                        </div>
                    </Dialog.Content>
                </Dialog.Root>

                <!-- 브랜드 워드마크 -->
                <button
                    type="button"
                    onclick={() => (navView = 'overview')}
                    class="flex shrink-0 items-center gap-2.5 rounded-xl py-1 pr-1 text-left active:scale-[0.98]"
                    aria-label="Quilt 개요로 이동"
                >
                    <span
                        class="flex items-center gap-2 {mode === 'dark'
                            ? 'brightness-0 invert'
                            : ''}"
                    >
                        <img src={emblem} alt="" class="size-6 sm:size-7" />
                        <img src={wordmark} alt="Quilt" class="h-4 w-auto sm:h-[18px]" />
                    </span>
                    <span
                        class="bg-(--lab-accent-soft) text-(--lab-accent-text) hidden rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline-block"
                    >
                        스토어
                    </span>
                </button>

                <!-- 중앙 다크 캡슐 슬라이딩 네비게이션 (Invelo 시그니처) -->
                <div class="lab-nav mx-auto hidden lg:block">
                    <SlidingPill
                        variant="dark-capsule"
                        ariaLabel="주요 탐색"
                        options={navOptions}
                        value={navView}
                        onChange={(id) => (navView = id as NavViewKey)}
                    />
                </div>

                {@render actions()}
            </div>
        </header>

        <main id="lab-main" class="mx-auto max-w-[1440px] px-4 pt-3 sm:px-7 sm:pt-4">
            {@render dashboard()}
        </main>
    {/if}

    <!-- 플로팅 토스트 피드백 -->
    {#if toastMessage}
        <div
            role="status"
            aria-live="polite"
            class="lab-toast fixed left-1/2 top-20 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-semibold shadow-xl"
        >
            {toastMessage}
        </div>
    {/if}

    <!-- 하단 플로팅 시안 비교 독 (헤더를 가리지 않고 시안 A/B/C·모드·밀도·모션 재실행 제어) -->
    {#if dockOpen}
        <aside
            aria-label="시안 비교 도구"
            class="lab-dock fixed bottom-4 left-1/2 z-40 flex w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full p-1.5"
        >
            <div
                class="bg-white/8 flex items-center gap-1 rounded-full p-0.5"
                role="group"
                aria-label="시안 선택"
            >
                {#each variantKeys as key (key)}
                    <button
                        type="button"
                        onclick={() => switchVariant(key)}
                        aria-pressed={variant === key}
                        aria-label={variants[key]}
                        class="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-all active:scale-[0.96] {variant ===
                        key
                            ? 'bg-(--lab-accent) text-(--lab-accent-ink) shadow-sm'
                            : 'text-white/70 hover:text-white'}"
                    >
                        {variants[key][0]}<span class="hidden sm:inline"
                            >{variants[key].slice(1)}</span
                        >
                    </button>
                {/each}
            </div>

            <span class="h-4 w-px bg-white/15" aria-hidden="true"></span>

            <button
                type="button"
                onclick={() => (mode = mode === 'light' ? 'dark' : 'light')}
                aria-label={mode === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'}
                class="hover:bg-white/12 inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-white/80 transition-colors hover:text-white active:scale-[0.95]"
            >
                {#if mode === 'light'}
                    <Moon class="size-3.5" />
                    <span class="hidden sm:inline">다크</span>
                {:else}
                    <Sun class="size-3.5" />
                    <span class="hidden sm:inline">라이트</span>
                {/if}
            </button>

            <button
                type="button"
                onclick={cycleDensity}
                aria-label="밀도 전환"
                class="hover:bg-white/12 hidden h-8 items-center rounded-full px-2.5 text-xs font-semibold text-white/80 transition-colors hover:text-white active:scale-[0.95] sm:inline-flex"
            >
                밀도: {densityLabels[density]}
            </button>

            <button
                type="button"
                onclick={replayMotion}
                aria-label="모션 다시보기"
                title="모션 다시보기"
                class="hover:bg-white/12 grid size-8 place-items-center rounded-full text-white/80 transition-colors hover:text-white active:scale-[0.92]"
            >
                <RefreshCw class="size-3.5" />
            </button>

            <button
                type="button"
                onclick={() => (dockOpen = false)}
                aria-label="비교 도구 접기"
                title="비교 도구 접기"
                class="hover:bg-white/12 grid size-8 place-items-center rounded-full text-white/55 transition-colors hover:text-white active:scale-[0.92]"
            >
                <X class="size-3.5" />
            </button>
        </aside>
    {:else}
        <button
            type="button"
            onclick={() => (dockOpen = true)}
            class="lab-dock fixed bottom-4 right-4 z-40 inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-bold text-white transition-transform hover:scale-[1.03] active:scale-[0.96]"
        >
            <span class="bg-(--lab-accent) size-2 rounded-full"></span>
            시안 비교 ({variants[variant][0]})
        </button>
    {/if}
</div>

<style>
    /* =====================================================================
       Quilt Dusty 뉴트럴 + Invelo 깊이감 + Toss 블루 강조 토큰
       ===================================================================== */
    [data-slot='overview-lab'] {
        --lab-radius: 20px;
        --lab-pad: 22px;
        --lab-gap: 18px;
        --lab-ease: cubic-bezier(0.22, 1, 0.36, 1);

        --lab-canvas: var(--neutral-100);
        --lab-card: var(--neutral-0);
        --lab-card-2: var(--neutral-50);
        --lab-well: var(--neutral-200);
        --lab-panel: var(--neutral-900);
        --lab-panel-2: var(--neutral-800);
        --lab-panel-ink: var(--neutral-50);
        --lab-panel-muted: var(--neutral-400);

        --lab-line: color-mix(in oklab, var(--neutral-900) 8%, transparent);
        --lab-line-strong: color-mix(in oklab, var(--neutral-900) 14%, transparent);
        --lab-shadow: 0 1px 2px color-mix(in oklab, var(--neutral-950) 5%, transparent),
            0 16px 34px -24px color-mix(in oklab, var(--neutral-950) 28%, transparent);
        --lab-shadow-hover: 0 4px 10px color-mix(in oklab, var(--neutral-950) 7%, transparent),
            0 24px 44px -22px color-mix(in oklab, var(--neutral-950) 34%, transparent);
        --lab-shadow-lg: 0 2px 8px color-mix(in oklab, var(--neutral-950) 10%, transparent),
            0 32px 64px -24px color-mix(in oklab, var(--neutral-950) 42%, transparent);

        /* Toss 선명한 블루 포인트 + 의미 색상 */
        --lab-accent: #3182f6;
        --lab-accent-hi: #1b64da;
        --lab-accent-soft: color-mix(in oklab, #3182f6 11%, transparent);
        --lab-accent-text: #1b64da;
        --lab-accent-ink: #ffffff;
        --lab-accent-glow: 0 8px 20px -8px rgba(49, 130, 246, 0.55);

        --lab-good: #0f9d58;
        --lab-good-soft: rgba(15, 157, 88, 0.11);
        --lab-bad: #e03e3e;
        --lab-bad-soft: rgba(224, 62, 62, 0.1);
        --lab-warn: #d97706;
        --lab-warn-soft: rgba(217, 119, 6, 0.12);

        background: var(--lab-canvas);
        overflow-x: clip;
    }

    [data-slot='overview-lab'][data-mode='dark'] {
        --lab-canvas: var(--neutral-950);
        --lab-card: var(--neutral-900);
        --lab-card-2: var(--neutral-800);
        --lab-well: color-mix(in oklab, var(--neutral-800) 85%, var(--neutral-700));
        --lab-panel: var(--neutral-800);
        --lab-panel-2: var(--neutral-700);
        --lab-panel-ink: var(--neutral-50);
        --lab-panel-muted: var(--neutral-400);

        --lab-line: color-mix(in oklab, var(--neutral-0) 9%, transparent);
        --lab-line-strong: color-mix(in oklab, var(--neutral-0) 22%, transparent);
        --lab-shadow: 0 1px 2px rgba(0, 0, 0, 0.35), 0 16px 34px -22px rgba(0, 0, 0, 0.72);
        --lab-shadow-hover: 0 4px 12px rgba(0, 0, 0, 0.45), 0 24px 48px -20px rgba(0, 0, 0, 0.85);
        --lab-shadow-lg: 0 2px 8px rgba(0, 0, 0, 0.5), 0 36px 72px -24px rgba(0, 0, 0, 0.9);

        --lab-accent: #3b89ff;
        --lab-accent-hi: #559bff;
        --lab-accent-soft: rgba(59, 137, 255, 0.17);
        --lab-accent-text: #85bcff;
        --lab-accent-ink: #ffffff;
        --lab-accent-glow: 0 8px 22px -8px rgba(59, 137, 255, 0.5);

        --lab-good: #52d695;
        --lab-good-soft: rgba(82, 214, 149, 0.15);
        --lab-bad: #ff7b7b;
        --lab-bad-soft: rgba(255, 123, 123, 0.15);
        --lab-warn: #fbbf24;
        --lab-warn-soft: rgba(251, 191, 36, 0.16);
    }

    [data-slot='overview-lab'][data-density='compact'] {
        --lab-pad: 16px;
        --lab-gap: 14px;
    }

    [data-slot='overview-lab'][data-density='comfortable'] {
        --lab-pad: 26px;
        --lab-gap: 22px;
    }

    .quilt[data-mode='light'] {
        --lab-well: var(--neutral-100);
        --lab-line: color-mix(in oklab, var(--neutral-900) 11%, transparent);
        --lab-shadow: 0 0 0 transparent;
    }

    .quilt[data-mode='light'] .order-list {
        padding: 0;
        border-radius: 0;
        box-shadow: none;
    }

    .quilt[data-mode='light'] .order-list :global([data-slot='accordion-item']) {
        border-top: 1px solid var(--lab-line);
        padding-top: 4px;
    }

    [data-slot='overview-lab'].quilt {
        --chrome: var(--chrome-soft);
        --lab-card: var(--surface-solid);
        background: var(--chrome);
        padding-bottom: 0;
    }
    @media (max-width: 639px) {
        .quilt .lab-heading > div:last-child,
        .quilt .lab-heading :global(.lab-segmented) {
            width: 100%;
        }
        .quilt .lab-heading :global([role='tab']) {
            flex: 1;
            padding-inline: 4px;
        }
    }
    .quilt .lab-heading {
        align-items: center;
    }
    .quilt h1 {
        font-size: 24px;
    }
    .quilt .lab-heading p {
        font-size: 13px;
    }
    .quilt .lab-heading .lab-cta {
        background: var(--lab-card);
        color: var(--foreground);
        box-shadow: inset 0 0 0 1px var(--lab-line-strong);
        border-radius: 12px;
    }
    .quilt .lab-heading .lab-cta:hover {
        background: var(--lab-well);
    }
    .lab-cta:disabled {
        opacity: 0.5;
        cursor: default;
    }
    /* 상단 쉘 */
    .lab-topbar {
        background: color-mix(in oklab, var(--lab-canvas) 88%, transparent);
        backdrop-filter: blur(14px);
    }

    .lab-topbar::after {
        content: '';
        position: absolute;
        inset: auto 0 0;
        height: 1px;
        background: var(--lab-line-strong);
        opacity: 0;
        transition: opacity 220ms var(--lab-ease);
    }

    .lab-topbar.is-stuck::after {
        opacity: 1;
    }

    .lab-root :global(.lab-sq) {
        background: var(--lab-card);
        color: var(--foreground);
        box-shadow: inset 0 0 0 1px var(--lab-line-strong);
    }

    .lab-root :global(.lab-sq:hover) {
        background: var(--lab-card-2);
    }

    .lab-root :global(.lab-popover),
    .lab-root :global(.lab-drawer) {
        background: var(--lab-card);
        color: var(--foreground);
        box-shadow:
            inset 0 0 0 1px var(--lab-line),
            var(--lab-shadow-lg);
    }

    .quilt :global(.lab-popover) {
        background: var(--surface-overlay);
        box-shadow: var(--overlay-shadow);
    }

    .quilt .lab-card:not(.order-list) {
        background: var(--surface-panel);
        box-shadow: var(--panel-shadow);
    }

    /* Invelo 깊이감 카드 */
    .lab-card {
        min-width: 0;
        border-radius: var(--lab-radius);
        padding: var(--lab-pad);
        background: var(--lab-card);
        box-shadow:
            inset 0 0 0 1px var(--lab-line),
            var(--lab-shadow);
    }

    /* 인터랙티브 KPI 타일 (Tostra 아이콘 반전 + Invelo 리프트 + Nurtra 다크 슬랩) */
    .lab-tile {
        min-width: 0;
        border-radius: calc(var(--lab-radius) - 2px);
        padding: 18px 20px;
        background: var(--lab-card);
        color: var(--foreground);
        box-shadow:
            inset 0 0 0 1px var(--lab-line),
            var(--lab-shadow);
    }

    .lab-tile-ico {
        background: var(--lab-card-2);
        color: var(--foreground);
        box-shadow: inset 0 0 0 1px var(--lab-line);
        transition:
            background-color 240ms var(--lab-ease),
            color 240ms var(--lab-ease),
            transform 240ms var(--lab-ease);
    }

    .lab-tile:hover .lab-tile-ico,
    .lab-tile:focus-visible .lab-tile-ico {
        background: var(--lab-accent);
        color: var(--lab-accent-ink);
        box-shadow: none;
        transform: scale(1.05);
    }

    .lab-tile--slab {
        background: var(--lab-panel);
        color: var(--lab-panel-ink);
        box-shadow:
            inset 0 0 0 1px rgba(255, 255, 255, 0.08),
            0 18px 34px -24px rgba(0, 0, 0, 0.65);
    }

    .lab-tile--slab .lab-tile-ico {
        background: rgba(255, 255, 255, 0.1);
        color: var(--lab-panel-ink);
        box-shadow: none;
    }

    .lab-tile--slab:hover .lab-tile-ico,
    .lab-tile--slab:focus-visible .lab-tile-ico {
        background: var(--lab-accent);
        color: var(--lab-accent-ink);
    }

    .lab-lift {
        transition:
            transform 280ms var(--lab-ease),
            box-shadow 280ms var(--lab-ease);
    }

    .lab-lift:hover {
        transform: translateY(-3px);
        box-shadow:
            inset 0 0 0 1px var(--lab-line-strong),
            var(--lab-shadow-hover);
    }

    .lab-tile--slab.lab-lift:hover {
        box-shadow:
            inset 0 0 0 1px rgba(255, 255, 255, 0.16),
            0 24px 44px -22px rgba(0, 0, 0, 0.78);
    }

    /* Toss 블루 프라이머리 CTA */
    .lab-cta {
        background: var(--lab-accent);
        color: var(--lab-accent-ink);
        box-shadow: var(--lab-accent-glow);
    }

    .lab-cta:hover {
        background: var(--lab-accent-hi);
        transform: translateY(-1px);
    }

    /* 하단 플로팅 비교 독 */
    .lab-dock {
        background: color-mix(in oklab, var(--neutral-900) 90%, transparent);
        backdrop-filter: blur(16px) saturate(1.4);
        box-shadow:
            inset 0 0 0 1px rgba(255, 255, 255, 0.12),
            0 18px 40px -16px rgba(0, 0, 0, 0.6);
    }

    .lab-toast {
        background: var(--neutral-900);
        color: var(--neutral-50);
        box-shadow:
            inset 0 0 0 1px rgba(255, 255, 255, 0.12),
            0 16px 36px -14px rgba(0, 0, 0, 0.5);
        animation: lab-reveal-up 260ms var(--lab-ease) both;
    }

    /* 순차 등장 모션 (Staggered Reveal) */
    .quilt .lab-reveal {
        animation: none;
    }
    @media (prefers-reduced-motion: no-preference) {
        .quilt [data-todo][aria-pressed='true'] > span:first-child {
            animation: lab-check 380ms cubic-bezier(0.2, 1.6, 0.35, 1);
        }
    }
    @media (prefers-reduced-motion: no-preference) {
        .quilt :global(.lab-popover[data-state='open']) {
            transform-origin: top right;
            animation: lab-pop 230ms var(--lab-ease);
        }
        .quilt :global(.lab-popover[data-state='closed']) {
            animation: lab-pop 130ms ease-in reverse;
        }
    }
    @keyframes lab-pop {
        from {
            opacity: 0;
            scale: 0.94;
            translate: 0 -5px;
        }
        to {
            opacity: 1;
            scale: 1;
            translate: 0 0;
        }
    }
    @keyframes lab-check {
        from {
            scale: 0.6;
        }
        to {
            scale: 1;
        }
    }
    .lab-reveal {
        animation: lab-reveal-up 520ms var(--lab-ease) both;
    }

    @keyframes lab-reveal-up {
        from {
            opacity: 0;
            transform: translateY(12px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .lab-reveal,
        .lab-toast,
        .lab-lift,
        .lab-tile-ico,
        .lab-cta {
            animation: none;
            transition: none;
            transform: none;
        }
    }
</style>
