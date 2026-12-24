<script lang="ts">
    import { prefersReducedMotion } from 'svelte/motion';
    import { untrack } from 'svelte';
    import { playback } from './playback';
    import { examples } from './registry';
    import type { Candidate } from '../motion-tokens';
    import './stage.css';
    let {
        name,
        token,
        speed,
        side
    }: { name: string; token: Candidate; speed: number; side: string } = $props();
    const Example = $derived(examples[name]);
    const player = untrack(() => playback(token, speed));
    let stage: HTMLElement;
    let demo: { run: () => void };
    $effect(() => {
        if (prefersReducedMotion.current)
            stage?.getAnimations({ subtree: true }).forEach((animation) => animation.finish());
    });
    export function run() {
        // Commit the reset layout before CSS transitions and FLIP capture the next state.
        stage.getBoundingClientRect();
        demo.run();
    }
</script>

<section aria-label={side ? side + ' 패턴' : '패턴 미리보기'}>
    <header>
        {#if side}<b>{side}</b>{/if}<strong>{token.easing}</strong><span
            >{player.duration} ms · 지연 {player.duration ? token.delay : 0} ms</span
        >
    </header>
    <div bind:this={stage} class="pattern-stage" style={player.style}>
        <Example {name} {player} bind:this={demo} />
    </div>
    <footer>
        {#if token.easing === '스프링'}강성 {token.stiffness} · 감쇠 {token.damping} ·
        {/if}이동 {token.distance}px · 배율 {token.scale}% · 불투명도 {token.opacity}% · 시차 {token.stagger}ms
    </footer>
</section>

<style>
    section {
        border: 1px solid var(--line);
        border-radius: 16px;
        overflow: hidden;
        min-width: 0;
    }
    header,
    footer {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 16px;
        font-size: 13px;
    }
    header b {
        background: var(--wash);
        color: var(--ink-blue);
        padding: 4px 9px;
        border-radius: 8px;
    }
    span {
        margin-left: auto;
    }
    span,
    footer {
        color: var(--muted-foreground);
        font-size: 12px;
    }
</style>
