<script lang="ts">
    import { getLabReport, periods, type Period } from '../overview-lab/lab-data';
    import Sparkline from '../overview-lab/sparkline.svelte';
    import AnimatedNumber from '../overview-lab/animated-number.svelte';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import TrendingUp from '@lucide/svelte/icons/trending-up';
    import TrendingDown from '@lucide/svelte/icons/trending-down';
    let {
        chart = 0,
        surface = 0,
        contextual
    }: { chart?: number; surface?: number; contextual: boolean } = $props();
    let period = $state<Period>('week');
    const report = $derived(getLabReport(period));
</script>

{#if report}
    {@const metric = report.summaryMetrics[0]}
    <section class="metric" class:panel={surface === 1} class:overlay={surface === 2}>
        <div class="flex items-center justify-between gap-2">
            <h3 class="text-sm font-semibold">{metric.label}</h3>
            <label
                class="text-muted-foreground relative inline-flex items-center gap-1 text-xs font-medium"
            >
                {periods[period]}<ChevronDown size={14} />
                <select
                    aria-label="매출 기간"
                    bind:value={period}
                    class="absolute inset-0 w-full cursor-pointer opacity-0"
                >
                    {#each Object.entries(periods) as [value, title] (value)}
                        <option {value}>{title}</option>
                    {/each}
                </select>
            </label>
        </div>
        <div class="mt-3 text-[27px] font-bold leading-tight tracking-tight">
            <AnimatedNumber value={metric.value} unit={metric.unit} />
        </div>
        <div class="text-muted-foreground mt-1.5 flex items-center gap-2 text-xs">
            <span class="delta" class:negative={!metric.positive}>
                {#if metric.positive}<TrendingUp size={13} />{:else}<TrendingDown size={13} />{/if}
                {metric.change}
            </span>
            {metric.subtext}
        </div>
        {#if chart !== 2}
            <div class="plot" aria-hidden="true">
                {#if chart === 0}
                    <Sparkline values={metric.spark} width={280} height={68} color="var(--blue)" />
                {:else}
                    {#each metric.spark as value, i (i)}
                        <span
                            style:height={Math.max(
                                2,
                                (value / Math.max(1, ...metric.spark)) * 100
                            ) + '%'}
                        ></span>
                    {/each}
                {/if}
            </div>
            <div class="text-muted-foreground flex justify-between text-[11px] tabular-nums">
                <span>{report.labels[0]}</span><span>{report.labels.at(-1)}</span>
            </div>
            <ul class="sr-only">
                {#each report.points as point (point.label)}
                    <li>{point.label} {point.current.toLocaleString('ko-KR')}원</li>
                {/each}
            </ul>
        {/if}
    </section>
    {#if contextual}
        <div class="flex w-full max-w-[338px] flex-wrap justify-between gap-2 py-2">
            {#each report.summaryMetrics.slice(1) as item (item.id)}
                <div class="grid gap-1">
                    <span class="text-muted-foreground text-xs">{item.label}</span><strong
                        >{item.value.toLocaleString('ko-KR')}{item.unit}</strong
                    >
                </div>
            {/each}
        </div>
    {/if}
{/if}

<style>
    .metric {
        width: min(100%, 338px);
        padding: 22px;
        border-radius: 20px;
        background: var(--surface-solid);
        box-shadow: var(--panel-shadow);
    }
    .metric.panel {
        background: var(--surface-panel);
    }
    .metric.overlay {
        background: var(--surface-overlay);
        box-shadow: var(--overlay-shadow);
    }
    label:focus-within {
        outline: 2px solid var(--blue);
        outline-offset: 4px;
        border-radius: 4px;
    }
    .delta {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        color: var(--ink-blue);
        background: var(--wash);
        font-weight: 650;
        padding: 3px 6px;
        border-radius: 6px;
    }
    .negative {
        color: var(--destructive);
        background: color-mix(in srgb, currentColor 9%, transparent);
    }
    .plot {
        height: 68px;
        display: flex;
        align-items: end;
        gap: 3%;
        margin: 24px 0 8px;
    }
    .plot :global(svg) {
        width: 100%;
        height: 100%;
    }
    .plot span {
        flex: 1;
        max-width: 36px;
        background: color-mix(in srgb, var(--blue) 38%, transparent);
        border-radius: 5px 5px 2px 2px;
    }
    .plot span:last-child {
        background: var(--blue);
    }
    @media (prefers-reduced-motion: no-preference) {
        .plot span {
            transition: height 0.3s ease-out;
        }
    }
</style>
