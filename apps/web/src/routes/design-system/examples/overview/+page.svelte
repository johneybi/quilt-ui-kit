<script lang="ts">
    import { resolve } from '$app/paths';
    import { page } from '$app/state';
    import { DropdownMenu } from 'bits-ui';
    import { Card } from '$lib/components/ui/card';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import TrendingUp from '@lucide/svelte/icons/trending-up';
    import TrendingDown from '@lucide/svelte/icons/trending-down';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import Check from '@lucide/svelte/icons/check';
    import AppShell from '$lib/components/dashboard/app-shell.svelte';
    import ComparisonChart from '$lib/components/dashboard/comparison-chart.svelte';
    import ActivityList from '$lib/components/dashboard/activity-list.svelte';
    import { EmptyState } from '$lib/components/ui/empty-state';
    import { Button } from '$lib/components/ui/button';
    import AccountActions from './account-actions.svelte';
    import { getReport, periods, views, won, type Period, type Transaction } from './sales';

    const panel = 'min-w-0 gap-0 rounded-[20px] p-4 sm:p-(--card-padding) shadow-none';
    const links = Object.entries(views).map(([key, label]) => ({
        key,
        label,
        href: key === 'overview' ? resolve('/design-system/examples/overview') : '?view=' + key
    }));
    const view = $derived(
        links.find((link) => link.key === page.url.searchParams.get('view')) ?? links[0]
    );
    const title = $derived(view.key === 'overview' ? '매출 현황' : view.label);
    const options = Object.keys(periods) as Period[];
    let period = $state<Period>('week');
    const report = $derived(getReport(period));

    function describe(row: Transaction) {
        return row.name + '님이 ' + (row.amount < 0 ? '환불했어요' : '주문했어요');
    }
    const notifications = getReport('week')?.activity.slice(0, 2).map(describe) ?? [];
    const activity = $derived(
        report?.activity.map((row) => ({
            id: row.id,
            title: describe(row),
            subtitle: row.time + ' · ' + row.item,
            value: (row.amount < 0 ? '−' : '+') + won(Math.abs(row.amount)),
            reversal: row.amount < 0,
            detail: `주문번호 ${row.id} · ${row.item} · ${row.amount < 0 ? '환불 완료' : '결제 완료'}`
        })) ?? []
    );
</script>

<svelte:head><title>{title} | Quilt</title></svelte:head>

<AppShell {links} current={view.href}>
    {#snippet actions()}<AccountActions {notifications} />{/snippet}
    <div class="flex items-center justify-between gap-2">
        <div>
            <h1 class="md:text-quilt-page text-2xl font-bold tracking-tight md:leading-tight">
                {title}
            </h1>
            <p class="text-muted-foreground mt-1 text-xs sm:text-sm">
                {report?.range ?? '2026년 10월'}
            </p>
        </div>
        <DropdownMenu.Root>
            <DropdownMenu.Trigger
                aria-label={'기간 선택, ' + periods[period]}
                class="bg-card hover:bg-accent flex min-h-10 shrink-0 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors md:gap-5 md:px-4"
            >
                {periods[period]}
                <ChevronDown size={16} />
            </DropdownMenu.Trigger>
            <DropdownMenu.Content
                align="end"
                sideOffset={8}
                class="bg-popover text-popover-foreground border-border z-30 w-40 rounded-xl border p-1.5 text-sm shadow-lg"
            >
                {#each options as option (option)}
                    <DropdownMenu.Item
                        class="data-highlighted:bg-muted flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 font-medium outline-none"
                        onSelect={() => (period = option)}
                    >
                        {periods[option]}
                        {#if period === option}<Check class="text-info size-5" /><span
                                class="sr-only">선택됨</span
                            >{/if}
                    </DropdownMenu.Item>
                {/each}
            </DropdownMenu.Content>
        </DropdownMenu.Root>
    </div>
    {#if report}
        {#key period}
            {#if view.key === 'overview'}
                <Card class={panel + ' mt-6'}>
                    <dl
                        aria-label="주요 지표"
                        aria-live="polite"
                        class="grid gap-y-5 min-[360px]:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr]"
                    >
                        {#each report.metrics as metric (metric.label)}
                            {@const down = metric.change.startsWith('−')}
                            <div
                                class="border-border/80 lg:not-first:border-l lg:not-first:pl-8 grid grid-cols-[1fr_auto] items-center min-[360px]:block min-[360px]:even:border-l min-[360px]:even:pl-5 sm:even:pl-6"
                            >
                                <dt class="text-muted-foreground col-span-2 text-sm font-medium">
                                    {metric.label}
                                </dt>
                                <dd
                                    class="mt-1 text-xl font-bold tabular-nums leading-tight sm:text-[26px]"
                                >
                                    {metric.value}
                                </dd>
                                <dd
                                    class="text-muted-foreground mt-1.5 flex items-center gap-2 text-xs font-medium"
                                >
                                    <span
                                        class="inline-flex items-center gap-1 font-semibold {down
                                            ? 'text-success'
                                            : 'text-info'}"
                                    >
                                        {#if down}<TrendingDown size={15} />{:else}<TrendingUp
                                                size={15}
                                            />{/if}
                                        {metric.change}
                                    </span>
                                    <span class="max-[460px]:sr-only">{report.comparison} 대비</span
                                    >
                                </dd>
                            </div>
                        {/each}
                    </dl>
                </Card>
            {/if}

            <div
                class="mt-4 grid gap-4 md:mt-5 md:gap-5 {view.key === 'overview'
                    ? 'lg:grid-cols-[minmax(0,1.6fr)_minmax(370px,1fr)]'
                    : ''}"
            >
                {#if view.key === 'overview' || view.key === 'settlement'}
                    <Card class={panel} role="region" aria-label="기간별 매출">
                        <h2 class="text-quilt-card">매출 추이</h2>
                        <ComparisonChart
                            points={report.points}
                            currentTotal={report.total}
                            previousTotal={report.priorTotal}
                            currentLabel={periods[period]}
                            previousLabel={report.comparison}
                            format={won}
                        />
                    </Card>
                {/if}
                {#if view.key === 'settlement'}
                    <Card class={panel}>
                        <h2 class="text-quilt-card mb-3">
                            {period === 'today' ? '시간대별' : '일자별'} 매출 · {won(report.total)}
                        </h2>
                        {#each report.points as point (point.label)}
                            <p
                                class="border-border flex justify-between border-b py-3 tabular-nums"
                            >
                                {point.label}<strong>{won(point.current)}</strong>
                            </p>
                        {/each}
                    </Card>
                {:else if view.key === 'customers'}
                    <Card class={panel}>
                        <h2 class="text-quilt-card mb-3">최근 거래 고객</h2>
                        {#each report.activity as row (row.id)}
                            <p
                                class="border-border flex flex-wrap justify-between gap-2 border-b py-4"
                            >
                                <strong>{row.name}</strong>{row.item}<span
                                    class="text-muted-foreground">{row.time}</span
                                >
                            </p>
                        {/each}
                    </Card>
                {:else}
                    <Card class={panel}>
                        <div class="mb-2 flex items-center justify-between">
                            <h2 class="text-quilt-card">
                                {view.key === 'overview' ? '최근 활동' : '최근 주문과 환불'}
                            </h2>
                            {#if view.key === 'overview'}
                                <a
                                    href="?view=orders"
                                    class="text-muted-foreground hover:text-foreground flex items-center gap-1 py-1 text-[13px] font-medium"
                                    >전체 보기 <ChevronRight size={14} /></a
                                >
                            {/if}
                        </div>
                        <ActivityList
                            items={view.key === 'overview' ? activity.slice(0, 5) : activity}
                        />
                    </Card>
                {/if}
            </div>
        {/key}
    {:else}
        <EmptyState
            title="이 기간에 거래가 없어요"
            description="다른 기간의 매출과 주문을 확인해 보세요."
        >
            <Button onclick={() => (period = 'week')}>최근 7일 보기</Button>
        </EmptyState>
    {/if}
</AppShell>
