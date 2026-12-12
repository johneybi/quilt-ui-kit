<script lang="ts">
    import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import Monitor from '@lucide/svelte/icons/monitor';
    import Smartphone from '@lucide/svelte/icons/smartphone';
    import { experiments, type Experiment } from './inventory';
    import Specimen from './specimen.svelte';

    import Inspector from './inspector.svelte';
    import { prefersReducedMotion } from 'svelte/motion';
    import Replay from '@lucide/svelte/icons/rotate-cw';
    import Scan from '@lucide/svelte/icons/scan';
    let { name, url }: { name: Experiment; url: (item: string) => string } = $props();
    let inspect = $state(false);
    let contextual = $state([false, false]);
    let specimens = $state<HTMLDivElement[]>([]);
    let variants = $state([0, 1]);
    let background = $state(1);
    let width = $state(0);
    let revision = $state(0);
    const surfaces = ['기본', 'Dusty', '블루', '격자'];
    let replay = $state(0);
    function enter(canvas: HTMLElement, initial: string) {
        let animations: Animation[] = [];
        function stop() {
            for (const animation of animations) animation.cancel();
            animations = [];
        }
        function play() {
            stop();
            if (prefersReducedMotion.current) return;
            const elements = canvas.querySelectorAll<HTMLElement>(
                '.sample.contextual, .sample:not(.contextual) .specimen > *'
            );
            animations = Array.from(elements, (element) =>
                element.animate(
                    [
                        { opacity: 0.35, translate: '0 8px' },
                        { opacity: 1, translate: '0 0' }
                    ],
                    { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }
                )
            );
        }
        play();
        return {
            update(next: string) {
                if (initial !== next) {
                    initial = next;
                    play();
                }
            },
            destroy() {
                stop();
            }
        };
    }
    function reset() {
        variants = [0, 1];
        background = 1;
        width = 0;
        contextual = [false, false];
        inspect = false;
        revision++;
    }
</script>

<div class="tools">
    <div class="flex items-center gap-2.5" role="group" aria-label="미리보기 배경">
        <span class="mr-1">배경</span>
        {#each surfaces as surface, i (surface)}
            <button
                class="swatch"
                data-bg={i}
                title={surface}
                aria-label={surface}
                aria-pressed={background === i}
                onclick={() => (background = i)}
            ></button>
        {/each}
    </div>
    <div class="flex items-center gap-2">
        <button
            class="reset"
            aria-label="진입 재생"
            title="입력 상태를 유지하고 진입 효과 재생"
            disabled={prefersReducedMotion.current}
            onclick={() => replay++}><Replay size={16} /></button
        >
        <button class="inspect" aria-pressed={inspect} onclick={() => (inspect = !inspect)}
            ><Scan size={16} />해부</button
        >
        <label class="picker">
            {#if width === 0}<Monitor size={16} />{:else}<Smartphone size={16} />{/if}
            {width ? width + 'px' : '자동 너비'}<ChevronDown size={14} />
            <select aria-label="미리보기 너비" bind:value={width}>
                <option value={0}>자동 너비</option>
                {#each [320, 390, 768] as size (size)}<option value={size}>{size}px</option>{/each}
            </select>
        </label>
        <button class="reset" title="비교 초기화" aria-label="비교 초기화" onclick={reset}
            ><RotateCcw size={16} /></button
        >
    </div>
</div>

<div class="comparison">
    {#each ['A', 'B'] as side, i (side)}
        <section aria-label={side + ' 시안'}>
            <div class="bar">
                <span class="side">{side}</span>
                <label class="picker">
                    {experiments[name].variants[variants[i]]}<ChevronDown size={14} />
                    <select aria-label={side + ' 시안 선택'} bind:value={variants[i]}>
                        {#each experiments[name].variants as variant, j (variant)}
                            <option value={j}>{variant}</option>
                        {/each}
                    </select>
                </label>
                <button
                    class="context"
                    aria-label={side + ' 조합 보기'}
                    aria-pressed={contextual[i]}
                    onclick={() => (contextual[i] = !contextual[i])}>조합 보기</button
                >
            </div>
            <div class="viewport">
                <div
                    class="canvas"
                    bind:this={specimens[i]}
                    use:enter={[
                        variants[i],
                        contextual[i],
                        revision,
                        replay,
                        prefersReducedMotion.current
                    ].join('-')}
                    data-bg={background}
                    style:width={width ? width + 'px' : '100%'}
                >
                    {#key name + revision + variants[i]}
                        <Specimen
                            {replay}
                            {name}
                            variant={variants[i]}
                            contextual={contextual[i]}
                        />
                    {/key}
                </div>
            </div>
            {#if inspect && specimens[i]}
                {#key name + revision + variants[i]}
                    <Inspector canvas={specimens[i]} {name} {url} {side} variant={variants[i]} />
                {/key}
            {/if}
        </section>
    {/each}
</div>

<style>
    .inspect,
    .context {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 34px;
        padding: 0 10px;
        border-radius: 9px;
        box-shadow: inset 0 0 0 1px var(--line);
    }
    .context {
        margin-left: auto;
        height: 29px;
        font-size: 12px;
        color: var(--muted-foreground);
    }
    .inspect:hover,
    .context:hover,
    .inspect[aria-pressed='true'],
    .context[aria-pressed='true'] {
        color: var(--ink-blue);
        background: var(--wash);
    }
    .tools,
    .bar,
    .picker,
    .reset,
    .side {
        display: flex;
        align-items: center;
    }
    .tools,
    .bar {
        font-size: 13px;
        font-weight: 550;
    }
    .tools {
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        margin: 28px 0 14px;
    }
    .reset,
    .picker {
        position: relative;
        gap: 8px;
        padding: 0 10px;
        height: 34px;
        border-radius: 9px;
    }
    .reset:hover,
    .picker:hover {
        background: var(--muted);
    }
    .tools .picker,
    .reset {
        box-shadow: inset 0 0 0 1px var(--line);
    }
    .picker select {
        position: absolute;
        inset: 0;
        opacity: 0;
        cursor: pointer;
        width: 100%;
        height: 100%;
    }
    .picker:focus-within {
        outline: 2px solid var(--blue);
    }
    [data-bg='0'] {
        background: var(--background);
    }
    [data-bg='1'] {
        background: light-dark(var(--neutral-75), var(--neutral-950));
    }
    [data-bg='2'] {
        background: light-dark(#edf4ff, #172639);
    }
    [data-bg='3'] {
        background:
            radial-gradient(var(--neutral-400) 0.8px, transparent 1px) center/14px 14px,
            var(--canvas-plain);
    }
    .swatch {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        box-shadow: inset 0 0 0 1px var(--line);
    }
    .swatch[data-bg='3'] {
        background-size: 5px 5px;
    }
    .swatch[aria-pressed='true'] {
        outline: 2px solid var(--blue);
        outline-offset: 2px;
    }
    .comparison {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 18px;
    }
    section {
        min-width: 0;
        border-radius: 17px;
        overflow: hidden;
        border: 1px solid var(--line);
        display: flex;
        flex-direction: column;
    }
    .bar {
        padding: 10px 15px;
        gap: 3px;
        border-bottom: 1px solid var(--line);
    }
    .side {
        justify-content: center;
        border-radius: 7px;
        font-size: 12px;
        width: 24px;
        height: 24px;
        font-weight: 700;
        background: var(--wash);
        color: var(--ink-blue);
    }
    .viewport {
        overflow: auto;
        flex: 1;
        display: flex;
        background: var(--canvas-grouped);
        max-height: 540px;
        min-height: 300px;
    }
    .canvas {
        flex: none;
        margin-inline: auto;
        min-height: clamp(340px, 42vh, 500px);
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-content: safe center;
        justify-items: center;
        padding: 24px;
        container-type: inline-size;
    }
    @container workspace (max-width:700px) {
        .comparison {
            grid-template-columns: 1fr;
        }
        .canvas {
            min-height: 296px;
            padding: 16px;
        }
    }
</style>
