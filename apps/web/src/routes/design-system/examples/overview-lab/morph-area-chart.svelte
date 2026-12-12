<script lang="ts">
    import { prefersReducedMotion } from 'svelte/motion';
    import { formatWon, formatWonCompact } from './lab-data';

    export interface ChartPoint {
        label: string;
        current: number;
        previous: number;
    }

    let {
        points,
        currentLabel,
        previousLabel,
        currentTotal,
        previousTotal,
        unit = '원',
        metric = '매출',
        height = 244,
        revealKey = 0
    }: {
        points: ChartPoint[];
        currentLabel: string;
        previousLabel: string;
        currentTotal: number;
        previousTotal: number;
        unit?: string;
        metric?: string;
        height?: number;
        revealKey?: number;
    } = $props();

    const gradId = $props.id();
    const VIEW_W = 600;
    const VIEW_H = 220;
    // 5구간과 6구간의 실제 관측점을 모두 포함한다.
    const SAMPLES = 61;

    let active = $state<number | null>(null);
    let plotEl = $state<HTMLDivElement | null>(null);
    const reducedMotion = $derived(prefersReducedMotion.current);
    let drawing = $state(false);
    let revealProgress = $state(0);

    // 모핑을 위해 이전 정규화 y 좌표(0~1)를 저장한다.
    let prevNormCurrent: number[] | null = null;
    let prevNormPrevious: number[] | null = null;
    let renderedCurrent = $state<number[]>([]);
    let renderedPrevious = $state<number[]>([]);

    function formatValue(value: number) {
        return unit === '원' ? formatWon(value) : value.toLocaleString('ko-KR') + unit;
    }

    function niceScale(maxValue: number, steps = 4) {
        if (maxValue <= 0) return { max: steps * 100000, step: 100000 };
        const rawStep = maxValue / steps;
        const mag = 10 ** Math.floor(Math.log10(rawStep));
        const norm = rawStep / mag;
        const mult = [1, 2, 2.5, 5, 7.5].find((step) => norm <= step) ?? 10;
        const step = unit === '원' ? mult * mag : Math.ceil(mult * mag);
        return { max: step * steps, step };
    }

    const scale = $derived.by(() => {
        const peak = Math.max(1, ...points.flatMap((p) => [p.current, p.previous]));
        return niceScale(peak * 1.1, 4);
    });

    const yTicks = $derived(Array.from({ length: 5 }, (_, i) => scale.max - i * scale.step));

    // 각 구간에서 관측값 범위를 벗어나지 않도록 극점의 기울기를 0으로 둔다.
    function resampleNormalized(values: number[], ceiling: number): number[] {
        if (values.length < 2) return Array(SAMPLES).fill((values[0] ?? 0) / ceiling);
        const last = values.length - 1;
        const slopes = values.map((value, i) => {
            if (i === 0) return values[1] - value;
            if (i === last) return value - values[i - 1];
            const before = value - values[i - 1];
            const after = values[i + 1] - value;
            return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
        });
        return Array.from({ length: SAMPLES }, (_, i) => {
            const pos = (i / (SAMPLES - 1)) * last;
            const j = Math.min(last - 1, Math.floor(pos));
            const t = pos - j;
            const blend = t * t * (3 - 2 * t);
            const tangent = t * (1 - t) * ((1 - t) * slopes[j] - t * slopes[j + 1]);
            return (values[j] + blend * (values[j + 1] - values[j]) + tangent) / ceiling;
        });
    }

    function buildSpline(values: number[]) {
        if (!values.length) return { line: '', area: '' };
        const coords = values.map((value, index) => {
            const x = (VIEW_W * index) / (values.length - 1);
            const y = VIEW_H * (1 - value);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        });
        const line = 'M' + coords.join(' L');
        return { line, area: `${line} L${VIEW_W},${VIEW_H} L0,${VIEW_H} Z` };
    }

    function easeOutExpo(t: number) {
        return t >= 1 ? 1 : 1 - 2 ** (-10 * t);
    }

    function easeInOutCubic(t: number) {
        return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    }

    const currentPath = $derived(buildSpline(renderedCurrent));
    const previousPath = $derived(buildSpline(renderedPrevious));

    // 최초 진입 및 다시보기 키 변경 시 좌→우 드로잉 애니메이션 실행
    $effect(() => {
        void revealKey;
        if (reducedMotion) {
            revealProgress = 1;
            drawing = false;
            return;
        }
        let raf = 0;
        const start = performance.now();
        const duration = 920;
        drawing = true;
        revealProgress = 0;

        const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            revealProgress = easeOutExpo(t);
            if (t < 1) {
                raf = requestAnimationFrame(tick);
            } else {
                drawing = false;
            }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    });

    // 기간 변경 시 곡선을 이전 상태에서 새 상태로 부드럽게 모핑한다.
    $effect(() => {
        active = null;
        const targetCur = resampleNormalized(
            points.map((p) => p.current),
            scale.max
        );
        const targetPrev = resampleNormalized(
            points.map((p) => p.previous),
            scale.max
        );

        if (!prevNormCurrent || !prevNormPrevious || reducedMotion) {
            renderedCurrent = targetCur;
            renderedPrevious = targetPrev;
            prevNormCurrent = targetCur;
            prevNormPrevious = targetPrev;
            return;
        }

        const fromCur = prevNormCurrent;
        const fromPrev = prevNormPrevious;
        const start = performance.now();
        const duration = 360;
        let raf = 0;

        const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const k = easeInOutCubic(t);
            renderedCurrent = targetCur.map((v, i) => fromCur[i] + (v - fromCur[i]) * k);
            renderedPrevious = targetPrev.map((v, i) => fromPrev[i] + (v - fromPrev[i]) * k);
            prevNormCurrent = renderedCurrent;
            prevNormPrevious = renderedPrevious;
            if (t < 1) raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    });

    function xPercent(index: number) {
        return points.length < 2 ? 50 : (index / (points.length - 1)) * 100;
    }

    function yPercent(value: number) {
        return 100 - (value / scale.max) * 100;
    }

    function handlePointerMove(event: PointerEvent) {
        if (!plotEl || points.length === 0) return;
        const rect = plotEl.getBoundingClientRect();
        const ratio = (event.clientX - rect.left) / Math.max(1, rect.width);
        const idx = Math.round(ratio * (points.length - 1));
        active = Math.max(0, Math.min(points.length - 1, idx));
    }

    const activePoint = $derived(active !== null ? points[active] : null);
    const activeDiff = $derived.by(() => {
        if (!activePoint || activePoint.previous <= 0) return null;
        const pct = ((activePoint.current - activePoint.previous) / activePoint.previous) * 100;
        return {
            text: `${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(1)}%`,
            positive: pct >= 0
        };
    });
</script>

<div class="flex flex-col gap-3">
    <div
        class="relative flex select-none gap-3.5 text-[11px] tabular-nums sm:gap-5 sm:text-xs"
        style:height="{height}px"
    >
        <div
            class="text-muted-foreground -mt-1.5 flex w-10 shrink-0 flex-col justify-between pb-[18px] text-right sm:w-12"
        >
            {#each yTicks as tick, idx (`${idx}-${tick}`)}
                <span class="leading-none">{unit === '원' ? formatWonCompact(tick) : tick}</span>
            {/each}
        </div>

        <div
            bind:this={plotEl}
            class="relative mr-2 min-w-0 flex-1 pb-6"
            role="presentation"
            onpointermove={handlePointerMove}
            onpointerleave={() => (active = null)}
        >
            <div class="relative size-full">
                <svg
                    aria-hidden="true"
                    viewBox="0 0 {VIEW_W} {VIEW_H}"
                    preserveAspectRatio="none"
                    class="absolute inset-0 size-full overflow-visible"
                >
                    <defs>
                        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="var(--lab-accent)" stop-opacity="0.22" />
                            <stop offset="70%" stop-color="var(--lab-accent)" stop-opacity="0.04" />
                            <stop offset="100%" stop-color="var(--lab-accent)" stop-opacity="0" />
                        </linearGradient>
                    </defs>

                    {#each yTicks as tick, i (`line-${i}-${tick}`)}
                        <line
                            x1="0"
                            x2={VIEW_W}
                            y1={(i * VIEW_H) / 4}
                            y2={(i * VIEW_H) / 4}
                            stroke="var(--lab-line-strong)"
                            stroke-dasharray={i === 4 ? undefined : '4 4'}
                            vector-effect="non-scaling-stroke"
                        />
                    {/each}

                    <path
                        d={currentPath.area}
                        fill="url(#{gradId})"
                        style:opacity={drawing ? Math.max(0, (revealProgress - 0.25) / 0.75) : 1}
                    />
                    <path
                        d={previousPath.line}
                        fill="none"
                        stroke="var(--muted-foreground)"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-dasharray="3 6"
                        opacity="0.6"
                        vector-effect="non-scaling-stroke"
                        style:clip-path={drawing
                            ? `inset(-12% ${Math.max(0, (1 - revealProgress) * 100)}% -12% 0)`
                            : undefined}
                    />
                    <path
                        d={currentPath.line}
                        fill="none"
                        stroke="var(--lab-accent)"
                        stroke-width="2.8"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        vector-effect="non-scaling-stroke"
                        style:clip-path={drawing
                            ? `inset(-12% ${Math.max(0, (1 - revealProgress) * 100)}% -12% 0)`
                            : undefined}
                    />
                </svg>

                {#if active !== null && activePoint}
                    {@const leftPct = xPercent(active)}
                    <span
                        aria-hidden="true"
                        class="chart-crosshair pointer-events-none absolute inset-y-0 w-px"
                        style:left="{leftPct}%"
                    ></span>
                    <span
                        aria-hidden="true"
                        class="chart-dot chart-dot--prev pointer-events-none absolute"
                        style:left="{leftPct}%"
                        style:top="{yPercent(activePoint.previous)}%"
                    ></span>
                    <span
                        aria-hidden="true"
                        class="chart-dot chart-dot--cur pointer-events-none absolute"
                        style:left="{leftPct}%"
                        style:top="{yPercent(activePoint.current)}%"
                    ></span>
                    <div
                        aria-hidden="true"
                        class="chart-tooltip pointer-events-none absolute z-20 w-48 rounded-2xl p-3 text-left text-xs"
                        class:is-left={leftPct > 50}
                        style:--point="{leftPct}%"
                        style:top="{Math.max(6, Math.min(58, yPercent(activePoint.current) - 18))}%"
                    >
                        <div class="mb-1.5 flex items-center justify-between gap-2">
                            <span class="font-semibold opacity-70">{activePoint.label}</span>
                            {#if activeDiff}
                                <span
                                    class="rounded-full px-1.5 py-0.5 text-[10.5px] font-bold {activeDiff.positive
                                        ? 'bg-[#3182f6]/25 text-[#93c5fd]'
                                        : 'bg-[#f87171]/25 text-[#fca5a5]'}"
                                >
                                    {activeDiff.text}
                                </span>
                            {/if}
                        </div>
                        <div class="flex items-center justify-between gap-2 py-0.5">
                            <span class="flex items-center gap-1.5 opacity-80">
                                <i class="bg-(--lab-accent) size-2 rounded-full"></i>{currentLabel}
                            </span>
                            <b class="font-bold tabular-nums">{formatValue(activePoint.current)}</b>
                        </div>
                        <div class="flex items-center justify-between gap-2 py-0.5">
                            <span class="flex items-center gap-1.5 opacity-65">
                                <i class="size-2 rounded-full bg-current opacity-50"
                                ></i>{previousLabel}
                            </span>
                            <span class="font-medium tabular-nums opacity-80"
                                >{formatValue(activePoint.previous)}</span
                            >
                        </div>
                    </div>
                {:else if points.length > 0}
                    {@const lastIndex = points.length - 1}
                    <span
                        aria-hidden="true"
                        class="chart-dot chart-dot--cur chart-dot--pulse pointer-events-none absolute"
                        style:left="{xPercent(lastIndex)}%"
                        style:top="{yPercent(points[lastIndex].current)}%"
                    ></span>
                {/if}

                {#each points as point, i (point.label)}
                    {@const isFirst = i === 0}
                    {@const isLast = i === points.length - 1}
                    <button
                        type="button"
                        class="absolute inset-y-0 cursor-crosshair focus-visible:outline-none {isFirst
                            ? ''
                            : isLast
                              ? '-translate-x-full'
                              : '-translate-x-1/2'}"
                        style:left="{xPercent(i)}%"
                        style:width="{(isFirst || isLast ? 50 : 100) /
                            Math.max(1, points.length - 1)}%"
                        aria-label={`${metric} ${point.label}, ${currentLabel} ${formatValue(point.current)}, ${previousLabel} ${formatValue(point.previous)}`}
                        onfocus={() => (active = i)}
                        onblur={() => (active = null)}
                        onclick={() => (active = i)}
                        onkeydown={(e) => {
                            if (e.key === 'Escape') active = null;
                        }}
                    >
                        <span
                            class="text-muted-foreground absolute top-full mt-2.5 whitespace-nowrap font-medium transition-colors {i %
                                2 ===
                                1 && !isLast
                                ? 'max-[420px]:hidden'
                                : ''} {isFirst
                                ? 'left-0'
                                : isLast
                                  ? 'right-0'
                                  : 'left-1/2 -translate-x-1/2'} {active === i
                                ? 'text-foreground font-bold'
                                : ''}"
                        >
                            {point.label}
                        </span>
                    </button>
                {/each}
            </div>
        </div>
    </div>

    <div
        class="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium"
    >
        <span class="inline-flex items-center gap-2">
            <i class="bg-(--lab-accent) h-[3px] w-4 rounded-full"></i>
            <span>{currentLabel}</span>
            <strong class="text-foreground font-semibold tabular-nums"
                >{formatValue(currentTotal)}</strong
            >
        </span>
        <span class="inline-flex items-center gap-2">
            <i class="chart-dash-legend h-[3px] w-4 rounded-full opacity-75"></i>
            <span>{previousLabel}</span>
            <strong class="text-foreground font-semibold tabular-nums"
                >{formatValue(previousTotal)}</strong
            >
        </span>
    </div>

    <div class="sr-only">
        <table>
            <caption>기간별 {metric} 추이</caption>
            <tbody>
                {#each points as point (point.label)}
                    <tr>
                        <th>{point.label}</th>
                        <td>{currentLabel}: {formatValue(point.current)}</td>
                        <td>{previousLabel}: {formatValue(point.previous)}</td>
                    </tr>
                {/each}
            </tbody>
        </table>
    </div>
</div>

<style>
    .chart-dash-legend {
        background: repeating-linear-gradient(90deg, currentColor 0 4px, transparent 4px 7px);
    }

    .chart-crosshair {
        background: repeating-linear-gradient(180deg, var(--lab-accent) 0 4px, transparent 4px 8px);
        opacity: 0.45;
        transition: left 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .chart-dot {
        border-radius: 999px;
        transform: translate(-50%, -50%);
        transition:
            left 140ms cubic-bezier(0.22, 1, 0.36, 1),
            top 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .chart-dot--cur {
        width: 13px;
        height: 13px;
        background: var(--lab-accent);
        border: 3px solid var(--lab-card);
        box-shadow: 0 0 0 4px var(--lab-accent-soft);
    }

    .chart-dot--prev {
        width: 9px;
        height: 9px;
        background: var(--muted-foreground);
        border: 2px solid var(--lab-card);
    }

    .chart-dot--pulse {
        animation: lab-dot-pulse 2.4s ease-in-out infinite;
    }

    .chart-tooltip {
        background: var(--lab-panel);
        color: var(--lab-panel-ink);
        box-shadow: var(--lab-shadow-lg);
        --offset: 12px;
        left: clamp(0px, calc(var(--point) + var(--offset)), max(0px, 100% - 12rem));
        max-width: 100%;
        transform: translateY(-16px);
        transition:
            left 160ms cubic-bezier(0.22, 1, 0.36, 1),
            top 160ms cubic-bezier(0.22, 1, 0.36, 1);
        animation: lab-tip-in 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .chart-tooltip.is-left {
        --offset: calc(-12rem - 12px);
    }

    @keyframes lab-tip-in {
        from {
            opacity: 0;
            scale: 0.94;
        }
        to {
            opacity: 1;
            scale: 1;
        }
    }

    @keyframes lab-dot-pulse {
        0%,
        100% {
            box-shadow: 0 0 0 4px var(--lab-accent-soft);
        }
        50% {
            box-shadow: 0 0 0 9px transparent;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .chart-crosshair,
        .chart-dot,
        .chart-tooltip {
            transition: none;
            animation: none;
        }
    }
</style>
