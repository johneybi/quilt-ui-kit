<script lang="ts">
    import { gsap } from 'gsap';
    import { prefersReducedMotion } from 'svelte/motion';

    let {
        value,
        underline = false,
        duration = 0.42
    }: { value: string; underline?: boolean; duration?: number } = $props();
    let marker: HTMLSpanElement;
    let positioned = false;

    $effect(() => {
        void value;
        const parent = marker.parentElement;
        const target = parent?.querySelector<HTMLElement>(
            '[aria-current], [aria-pressed="true"], [aria-selected="true"]'
        );
        if (!parent || !target) return;
        const reduced = prefersReducedMotion.current;
        let lastBounds: { x: number; y: number; width: number; height: number } | undefined;
        function sync(animate: boolean) {
            if (!target || !target.offsetWidth) return;
            const bounds = {
                x: target.offsetLeft,
                y: target.offsetTop,
                width: target.offsetWidth,
                height: target.offsetHeight
            };
            if (
                lastBounds &&
                bounds.x === lastBounds.x &&
                bounds.y === lastBounds.y &&
                bounds.width === lastBounds.width &&
                bounds.height === lastBounds.height
            )
                return;
            lastBounds = bounds;
            if (animate && positioned && !reduced) {
                gsap.to(marker, { ...bounds, duration, ease: 'expo.out', overwrite: true });
            } else {
                gsap.set(marker, { ...bounds, overwrite: true });
            }
            positioned = true;
        }
        sync(true);
        const resize = new ResizeObserver(() => sync(false));
        resize.observe(parent);
        resize.observe(target);
        return () => {
            resize.disconnect();
            gsap.killTweensOf(marker);
        };
    });
</script>

<span bind:this={marker} class:underline aria-hidden="true"></span>

<style>
    span {
        pointer-events: none;
        position: absolute;
        top: 0;
        left: 0;
        border-radius: inherit;
        background: var(--lab-accent-soft);
        z-index: -1;
    }
    .underline {
        background: transparent;
    }
    .underline::after {
        content: '';
        position: absolute;
        bottom: 7px;
        inset-inline: 0;
        height: 3px;
        border-radius: 3px;
        background: var(--lab-accent);
    }
</style>
