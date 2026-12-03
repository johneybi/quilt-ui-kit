<script lang="ts">
    import { page } from '$app/state';
    import { DropdownMenu } from 'bits-ui';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import Check from '@lucide/svelte/icons/check';
    import AppShell from '$lib/components/dashboard/app-shell.svelte';
    import ComparisonChart from '$lib/components/dashboard/comparison-chart.svelte';
    import ActivityList from '$lib/components/dashboard/activity-list.svelte';
    import { EmptyState } from '$lib/components/ui/empty-state';
    import { Button } from '$lib/components/ui/button';
    import AccountActions from './account-actions.svelte';
    import { getReport, periods, views, won, type Period, type Transaction } from './sales';

    const links = Object.entries(views).map(([key, label]) => ({
        key,
        label,
        href: key === 'overview' ? '/design-system/examples/overview' : '?view=' + key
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
    <div class="flex items-start justify-between gap-2">
        <div>
            <h1 class="text-3xl font-extrabold tracking-tight md:text-[44px] md:leading-tight">
                {title}
            </h1>
            <p class="text-muted-foreground mt-2 text-sm font-medium md:text-lg">
                {report?.range ?? '2026년 10월'}
            </p>
        </div>
        <DropdownMenu.Root>
            <DropdownMenu.Trigger
                aria-label={'기간 선택, ' + periods[period]}
                class="border-border hover:bg-muted flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3 font-semibold transition-colors md:min-h-14 md:gap-6 md:px-5 md:text-xl"
            >
                {periods[period]}
                <ChevronDown size={20} />
            </DropdownMenu.Trigger>
            <DropdownMenu.Content
                align="end"
                sideOffset={8}
                class="bg-popover text-popover-foreground border-border z-30 w-44 rounded-xl border p-1.5 shadow-lg"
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
                <dl
                    aria-label="주요 지표"
                    aria-live="polite"
                    class="mt-8 grid gap-y-5 sm:grid-cols-2 md:mt-14 xl:grid-cols-[1.3fr_1fr_1fr_1fr]"
                >
                    {#each report.metrics as metric, i (metric.label)}
                        {@const down = metric.change.startsWith('−')}
                        <div
                            class="border-border/70 xl:not-first:border-l xl:not-first:pl-10 grid grid-cols-[1fr_auto] items-center sm:block sm:even:border-l sm:even:pl-9"
                        >
                            <dt class="text-muted-foreground col-span-2 font-semibold lg:text-xl">
                                {metric.label}
                            </dt>
                            <dd
                                class="mt-1 whitespace-nowrap text-[28px] font-bold tabular-nums leading-tight tracking-[-0.035em] max-[365px]:text-2xl md:mt-3 md:flex md:h-14 md:items-end xl:h-[70px] {i ===
                                0
                                    ? 'md:text-[44px] xl:text-[clamp(44px,3.9vw,56px)]'
                                    : 'md:text-[40px] xl:text-[46px]'}"
                            >
                                {metric.value}
                            </dd>
                            <dd
                                class="text-muted-foreground mt-1 flex flex-wrap items-center justify-end gap-2 text-xs font-medium sm:mt-3 sm:justify-start md:text-base"
                            >
                                <span
                                    class="rounded-full px-2.5 py-1 font-bold {down
                                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                        : 'bg-info/10 text-info'}"
                                >
                                    <span aria-hidden="true">{down ? '▼' : '▲'}</span>
                                    {metric.change}
                                </span>
                                <span class="max-[365px]:sr-only">{report.comparison} 대비</span>
                            </dd>
                        </div>
                    {/each}
                </dl>
            {/if}

            <div
                class="mt-12 grid gap-12 md:mt-16 {view.key === 'overview'
                    ? 'xl:grid-cols-[1.75fr_1fr] xl:gap-9'
                    : ''}"
            >
                {#if view.key === 'overview' || view.key === 'settlement'}
                    <section class="min-w-0" aria-label="기간별 매출">
                        <h2 class="text-2xl md:text-3xl">매출 추이</h2>
                        <ComparisonChart
                            points={report.points}
                            currentTotal={report.total}
                            previousTotal={report.priorTotal}
                            currentLabel={periods[period]}
                            previousLabel={report.comparison}
                            format={won}
                        />
                    </section>
                {/if}
                {#if view.key === 'settlement'}
                    <section>
                        <h2 class="mb-4 text-2xl">
                            {period === 'today' ? '시간대별' : '일자별'} 매출 · {won(report.total)}
                        </h2>
                        {#each report.points as point (point.label)}
                            <p
                                class="border-border flex justify-between border-b py-3 tabular-nums"
                            >
                                {point.label}<strong>{won(point.current)}</strong>
                            </p>
                        {/each}
                    </section>
                {:else if view.key === 'customers'}
                    <section>
                        <h2 class="mb-4 text-2xl">최근 거래 고객</h2>
                        {#each report.activity as row (row.id)}
                            <p
                                class="border-border flex flex-wrap justify-between gap-2 border-b py-4"
                            >
                                <strong>{row.name}</strong>{row.item}<span
                                    class="text-muted-foreground">{row.time}</span
                                >
                            </p>
                        {/each}
                    </section>
                {:else}
                    <section
                        class="min-w-0 {view.key === 'overview'
                            ? 'border-border/70 xl:border-l xl:pl-9'
                            : ''}"
                    >
                        <h2 class="mb-4 text-2xl md:text-3xl">
                            {view.key === 'overview' ? '최근 활동' : '최근 주문과 환불'}
                        </h2>
                        <ActivityList
                            items={view.key === 'overview' ? activity.slice(0, 5) : activity}
                        />
                    </section>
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
