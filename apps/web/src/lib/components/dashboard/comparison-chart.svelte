<script lang="ts">
    let {
        points,
        currentTotal,
        previousTotal,
        currentLabel,
        previousLabel,
        format
    }: {
        points: { label: string; current: number; previous: number }[];
        currentTotal: number;
        previousTotal: number;
        currentLabel: string;
        previousLabel: string;
        format: (n: number) => string;
    } = $props();

    const id = $props.id();
    const steps = 6;
    const ticks = Array.from({ length: steps + 1 }, (_, index) => index);
    const peak = $derived(Math.max(1, ...points.flatMap((p) => [p.current, p.previous])));
    const magnitude = $derived(10 ** Math.floor(Math.log10(peak / steps)));
    const step = $derived(Math.ceil(peak / steps / magnitude) * magnitude);
    const ceiling = $derived(step * steps);
    const x = (i: number) => (i * 100) / Math.max(1, points.length - 1);
    const y = (value: number) => 100 - (value / ceiling) * 100;
    let active = $state<number | null>(null);

    function path(key: 'current' | 'previous') {
        return points
            .map((p, i) => {
                if (i === 0) return 'M0 ' + y(p[key]);
                const middle = (x(i - 1) + x(i)) / 2;
                return `C${middle} ${y(points[i - 1][key])} ${middle} ${y(p[key])} ${x(i)} ${y(p[key])}`;
            })
            .join(' ');
    }
</script>

<div
    class="text-muted-foreground mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-medium md:text-[13px]"
>
    <span class="flex items-center gap-2"
        ><span class="bg-(--series) h-[3px] w-5 rounded"></span>{currentLabel}
        <strong class="text-foreground">{format(currentTotal)}</strong></span
    >
    <span class="flex items-center gap-2"
        ><span class="w-5 border-t-[3px] border-dotted border-current opacity-80"
        ></span>{previousLabel}
        <strong class="text-foreground">{format(previousTotal)}</strong></span
    >
</div>
<div class="mb-7 mr-4 mt-9 flex h-44 gap-3 text-[11px] tabular-nums sm:h-60 sm:gap-5 sm:text-xs">
    <div class="text-muted-foreground grid text-right">
        {#each ticks as i (i)}
            <span
                class="relative col-start-1 row-start-1 -translate-y-1/2 self-start"
                style:top={(i * 100) / steps + '%'}>{format(ceiling - i * step)}</span
            >
        {/each}
    </div>
    <div class="relative flex-1">
        <svg
            aria-hidden="true"
            class="absolute size-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
        >
            <defs>
                <linearGradient {id} x1="0" y1="0" x2="0" y2="1">
                    <stop stop-color="var(--series)" stop-opacity="0.14" />
                    <stop offset="1" stop-color="var(--series)" stop-opacity="0.01" />
                </linearGradient>
            </defs>
            {#each ticks as i (i)}
                <line
                    x2="100"
                    y1={(i * 100) / steps}
                    y2={(i * 100) / steps}
                    stroke="var(--border)"
                    stroke-dasharray="4 3"
                    vector-effect="non-scaling-stroke"
                />
            {/each}
            <path d={path('current') + ' L100 100 L0 100 Z'} fill={'url(#' + id + ')'} />
            <path
                d={path('previous')}
                fill="none"
                stroke="var(--muted-foreground)"
                opacity=".78"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-dasharray="1 7"
                vector-effect="non-scaling-stroke"
            />
            <path
                d={path('current')}
                fill="none"
                stroke="var(--series)"
                stroke-width="2.75"
                vector-effect="non-scaling-stroke"
            />
        </svg>
        {#each points as point, i (point.label)}
            <button
                type="button"
                class="absolute inset-y-0 -translate-x-1/2 cursor-crosshair rounded"
                style:left={x(i) + '%'}
                style:width={i === 0 || i === points.length - 1
                    ? 'min(40px, ' + x(1) + '%)'
                    : x(1) + '%'}
                aria-label={`${point.label}, ${currentLabel} ${format(point.current)}, ${previousLabel} ${format(point.previous)}`}
                onpointerenter={() => (active = i)}
                onpointerleave={() => (active = null)}
                onfocus={() => (active = i)}
                onblur={() => (active = null)}
                onclick={() => (active = i)}
                onkeydown={(e) => {
                    if (e.key === 'Escape') active = null;
                }}
            >
                <span
                    class="{i % 2 && i !== points.length - 1
                        ? 'max-[390px]:hidden'
                        : ''} text-muted-foreground absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap"
                    >{point.label}</span
                >
                {#if active === i || i === points.length - 1}
                    <span
                        class="bg-(--series) border-card -translate-1/2 absolute left-1/2 size-3.5 rounded-full border-2"
                        style:top={y(point.current) + '%'}
                    ></span>
                {/if}
            </button>
            {#if active === i}
                <div
                    aria-hidden="true"
                    class="border-current/25 pointer-events-none absolute inset-y-0 border-l border-dashed"
                    style:left={x(i) + '%'}
                ></div>
                <div
                    aria-hidden="true"
                    class="text-neutral-0 pointer-events-none absolute z-10 grid w-44 gap-1 rounded-xl bg-neutral-900 p-3 text-left text-xs shadow-lg"
                    style:left={'clamp(0px, calc(' + x(i) + '% - 5.5rem), 100% - 11rem)'}
                    style:bottom={'calc(' + (point.current / ceiling) * 100 + '% + 14px)'}
                >
                    <span class="text-neutral-300">{point.label}</span>
                    <span class="flex justify-between"
                        >{currentLabel}<b>{format(point.current)}</b></span
                    >
                    <span class="flex justify-between"
                        >{previousLabel}<b>{format(point.previous)}</b></span
                    >
                </div>
            {/if}
        {/each}
    </div>
</div>
