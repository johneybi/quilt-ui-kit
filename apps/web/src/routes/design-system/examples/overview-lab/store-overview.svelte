<script lang="ts">
    import type { Snippet } from 'svelte';
    import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import SelectionMarker from './selection-marker.svelte';
    import AnimatedNumber from './animated-number.svelte';
    import ActivityFeed from './activity-feed.svelte';
    import RankBars from './rank-bars.svelte';
    import MorphAreaChart from './morph-area-chart.svelte';
    import { periods, type getLabReport, type Period, type TodoItem } from './lab-data';

    let {
        report,
        revealKey,
        period,
        remainingTodos,
        todoList,
        openView
    }: {
        revealKey: number;
        report: NonNullable<ReturnType<typeof getLabReport>>;
        period: Period;
        remainingTodos: number;
        todoList: Snippet<[TodoItem[]]>;
        openView: (view: 'orders' | 'settlement') => void;
    } = $props();

    let selected = $state('revenue');
    const metric = $derived(
        report.summaryMetrics.find((item) => item.id === selected) ?? report.summaryMetrics[0]
    );
    const series = $derived.by(() => {
        if (metric.id === 'revenue' || metric.id === 'payout')
            return { points: report.points, previousTotal: report.priorTotal };
        const previous = report.comparisonSeries[metric.id];
        return {
            points: report.labels.map((label, i) => ({
                label,
                current: metric.spark[i],
                previous: previous[i]
            })),
            previousTotal: previous.reduce((sum, count) => sum + count, 0)
        };
    });
</script>

<div class="workspace">
    <section data-motion-card class="panel trend" aria-label="스토어 지표">
        <div class="metrics" role="group" aria-label="차트 지표 선택">
            <SelectionMarker value={selected} />
            {#each report.summaryMetrics as item (item.id)}
                <button
                    type="button"
                    aria-pressed={selected === item.id}
                    onclick={() => (selected = item.id)}
                >
                    <span class="flex items-center gap-2">
                        {item.label}
                        <span class="delta" class:negative={!item.positive}>{item.change}</span>
                    </span>
                    <strong
                        >{#key revealKey}<AnimatedNumber
                                value={item.value}
                                duration={760}
                            />{/key}<small>{item.unit}</small></strong
                    >
                </button>
            {/each}
        </div>
        <div class="plot">
            <MorphAreaChart
                points={series.points}
                metric={metric.label}
                unit={metric.unit}
                currentTotal={metric.value}
                previousTotal={series.previousTotal}
                currentLabel={periods[period]}
                previousLabel={report.comparison}
                {revealKey}
                height={240}
            />
        </div>
    </section>

    <div class="side">
        <button
            data-motion-card
            type="button"
            class="payout"
            onclick={() => openView('settlement')}
        >
            <span class="pattern" aria-hidden="true"></span>
            <span class="flex items-center gap-1.5 text-sm font-semibold">
                {period === 'previous' ? '정산 완료' : '정산 예정'}
                <ArrowUpRight size={16} />
            </span>
            <strong
                >{#key revealKey}<AnimatedNumber
                        value={report.payoutReady}
                        duration={880}
                    />{/key}<small>원</small></strong
            >
            <span class="text-[13px] text-white/75">
                {#if period === 'week'}12월 5일 642만 원 · 7일 540만 원
                {:else if period === 'previous'}11월 27일 입금 완료
                {:else}12월 4일 매출 기준{/if}
            </span>
        </button>
        <section data-motion-card class="panel tasks">
            <h2>처리할 일 <span aria-live="polite">{remainingTodos || '모두 완료'}</span></h2>
            {@render todoList(report.todos)}
        </section>
    </div>

    <div class="details">
        <section data-motion-card class="panel">
            <div class="flex items-center justify-between">
                <h2>최근 주문 · 환불</h2>
                <button
                    class="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-[13px] font-medium"
                    type="button"
                    onclick={() => openView('orders')}>전체 보기 <ChevronRight size={15} /></button
                >
            </div>
            <div class="mt-3"><ActivityFeed items={report.activity.slice(0, 4)} /></div>
        </section>
        <section data-motion-card class="panel">
            <h2>상품별 매출 순위</h2>
            <RankBars rows={report.topProducts} {revealKey} />
        </section>
    </div>
</div>

<style>
    .workspace,
    .side,
    .details {
        display: grid;
        gap: var(--lab-gap);
        min-width: 0;
    }
    .side {
        grid-template-rows: auto 1fr;
    }
    .details {
        grid-column: 1/-1;
    }
    .panel,
    .payout {
        min-width: 0;
        padding: var(--lab-pad);
        border-radius: var(--lab-radius);
        box-shadow: var(--panel-shadow);
    }
    .panel {
        background: var(--surface-panel);
    }
    h2 {
        font-size: 17px;
        font-weight: 700;
        letter-spacing: -0.025em;
    }
    h2 span {
        color: var(--lab-accent-text);
        margin-left: 4px;
        font-size: 14px;
    }
    .panel > :global(ul) {
        margin-top: 12px;
    }
    .tasks :global(ul) {
        margin-inline: -8px;
    }
    .trend {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 32px;
    }
    .metrics {
        position: relative;
        isolation: isolate;
        border-radius: 13px;
        display: grid;
        grid-template-columns: 1.45fr 1fr;
        gap: 4px;
    }
    .metrics button {
        text-align: left;
        border-radius: 13px;
        padding: 12px;
        font-weight: 600;
        font-size: 13px;
        color: var(--muted-foreground);
        transition: background 0.18s;
    }
    .metrics button:hover:not([aria-pressed='true']) {
        background: var(--lab-card-2);
    }
    .metrics button[aria-pressed='true'] {
        color: var(--lab-accent-text);
    }
    strong {
        display: block;
        font-variant-numeric: tabular-nums;
        letter-spacing: -0.035em;
        font-size: clamp(21px, 2.3cqw, 26px);
        line-height: 1.25;
        margin-top: 6px;
        color: var(--foreground);
    }
    small {
        margin-left: 2px;
        font-weight: 600;
        font-size: 0.64em;
    }
    .delta {
        font-weight: 600;
        color: var(--lab-accent-text);
        font-size: 12px;
    }
    .negative {
        color: var(--lab-bad);
    }
    .plot {
        margin: 0 6px 0 -8px;
    }
    .payout {
        box-shadow:
            inset 0 0 0 1px rgb(255 255 255 / 10%),
            var(--panel-shadow-outer);
        position: relative;
        text-align: left;
        overflow: hidden;
        isolation: isolate;
        background: linear-gradient(112deg, var(--neutral-900), var(--neutral-800));
        color: white;
    }
    .payout strong {
        font-size: 28px;
        color: white;
        margin: 7px 0 12px;
    }
    .pattern {
        z-index: -1;
        position: absolute;
        right: -28px;
        top: 50%;
        width: 204px;
        height: 204px;
        mask-image: url('$lib/assets/emblem.svg');
        mask-size: 128px;
        mask-repeat: no-repeat;
        mask-position: 85% center;
        background: linear-gradient(100deg, transparent 18%, #a1c7ff80);
        transform: translateY(-50%) rotate(-10deg);
        transition: translate 0.35s var(--lab-ease);
    }
    @media (prefers-reduced-motion: no-preference) {
        .metrics button,
        .payout {
            transition:
                background-color 0.18s,
                translate 0.24s var(--lab-ease),
                scale 0.2s var(--lab-ease);
        }
        .payout:hover {
            translate: 0 -2px;
        }
        .metrics button:active,
        .payout:active {
            scale: 0.98;
        }
        .payout:hover .pattern {
            translate: -10px 0;
        }
    }
    @container (min-width: 680px) {
        .metrics {
            grid-template-columns: 1.45fr 1fr 1fr 0.85fr;
        }
        .side,
        .details {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .side {
            grid-template-rows: auto;
        }
    }
    @container (min-width: 960px) {
        .workspace {
            grid-template-columns: minmax(0, 1.95fr) minmax(355px, 1fr);
        }
        .side {
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr;
        }
    }
    @container (width < 680px) {
        .panel,
        .payout {
            padding: min(var(--lab-pad), 16px);
        }
        .metrics button {
            padding: 10px 8px;
        }
        .metrics button > span {
            gap: 4px;
            font-size: 12px;
        }
        .delta {
            font-size: 11px;
        }
        .trend {
            gap: 24px;
        }
        .plot {
            margin-left: -14px;
        }
    }
    @container (max-width: 338px) {
        strong {
            font-size: 18px;
        }
        .tasks :global(button) {
            gap: 6px;
            padding-inline: 5px;
        }
        .metrics button > span {
            flex-wrap: wrap;
        }
    }
</style>
