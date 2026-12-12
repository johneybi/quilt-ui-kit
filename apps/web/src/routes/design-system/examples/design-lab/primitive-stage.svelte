<script lang="ts">
    import type { Candidate, trajectory } from './motion-tokens';
    import type { Primitive } from './motion-primitives';
    let {
        demo,
        token,
        profile,
        time
    }: { demo: Primitive; token: Candidate; profile: ReturnType<typeof trajectory>; time: number } =
        $props();
    const count = $derived(demo.sample === 'series' ? 5 : demo.sample === 'pair' ? 2 : 1);
    function paint(i: number) {
        const { duration, samples } = profile;
        const delay = token.delay + (demo.sample === 'series' ? i * token.stagger : 0);
        const fraction = duration ? Math.max(0, Math.min(1, (time - delay) / duration)) : 1;
        const position = fraction * (samples.length - 1);
        const index = Math.floor(position);
        const p =
            samples[index] +
            ((samples[index + 1] ?? samples[index]) - samples[index]) * (position - index);
        return demo.paint(p, token, i);
    }
</script>

<div class="demo" class:series={demo.sample === 'series'} role="img" aria-label={demo.label}>
    {#if demo.sample === 'line'}
        <svg viewBox="0 0 180 72" width="180" fill="none" stroke-width="7" stroke-linecap="round">
            <path d="M8 56 C54 56 30 8 73 16 S120 82 172 10" stroke="var(--line)" />
            <path
                data-paint
                d="M8 56 C54 56 30 8 73 16 S120 82 172 10"
                stroke="var(--blue)"
                pathLength="100"
                stroke-dasharray="100"
                style={paint(0)}
            />
        </svg>
    {:else if demo.sample === 'number'}
        <b data-paint>{Number(paint(0)).toLocaleString('ko-KR')}</b>
    {:else}
        {#each Array.from({ length: count }, (_, i) => i) as i (i)}
            <div
                data-paint
                class="tile"
                class:ring={demo.sample === 'ring'}
                class:alt={demo.sample === 'pair' && i === 1}
                style={paint(i)}
                style:transform-origin={token.originX + '% ' + token.originY + '%'}
            >
                <span></span>
            </div>
        {/each}
        {#if demo.fields.includes('originX')}<i
                style:left={token.originX + '%'}
                style:top={token.originY + '%'}
            ></i>{/if}
    {/if}
</div>

<style>
    .demo {
        position: relative;
        display: grid;
        place-items: center;
        width: 80px;
        height: 80px;
    }
    .tile {
        grid-area: 1/1;
        width: 80px;
        height: 80px;
        display: grid;
        place-items: center;
        background: var(--blue);
        border-radius: 22px;
        color: white;
    }
    .tile span {
        width: 32px;
        aspect-ratio: 1;
        border: 8px solid;
        border-radius: 50%;
        position: relative;
    }
    .tile span:after {
        content: '';
        position: absolute;
        background: currentColor;
        width: 15px;
        height: 7px;
        right: -11px;
        bottom: -6px;
        transform: rotate(45deg);
        border-radius: 4px;
    }
    .alt {
        background: #795bea;
        border-radius: 50%;
    }
    .alt span {
        border-radius: 6px;
    }
    .alt span:after,
    .series span,
    .ring span {
        display: none;
    }
    .series {
        width: auto;
        display: flex;
        gap: 8px;
    }
    .series .tile {
        width: 32px;
        height: 40px;
        border-radius: 10px;
    }
    .ring {
        background: none;
        border: 3px solid var(--blue);
        border-radius: 50%;
    }
    b {
        font-size: 32px;
        font-variant-numeric: tabular-nums;
    }
    svg,
    b {
        position: absolute;
    }
    i {
        position: absolute;
        translate: -50% -50%;
        width: 9px;
        height: 9px;
        background: var(--foreground);
        border: 2px solid var(--background);
        border-radius: 50%;
    }
</style>
