import { onDestroy, tick } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';
import { trajectory, type Candidate } from '../motion-tokens';

export function playback(token: Candidate, speed: number) {
    const { samples, duration } = trajectory(token);
    const instant = () => prefersReducedMotion.current || !duration;
    const easing = (t: number) => {
        const index = Math.min(samples.length - 1, Math.max(0, t * (samples.length - 1)));
        const i = Math.floor(index);
        return samples[i] + ((samples[i + 1] ?? samples[i]) - samples[i]) * (index - i);
    };
    const timing = () => ({
        duration: instant() ? 0 : duration / speed,
        delay: instant() ? 0 : token.delay / speed,
        easing
    });
    const timers = new Map<string, ReturnType<typeof setTimeout>>();
    const frames = new Map<string, number>();
    function cancel(key = 'task') {
        clearTimeout(timers.get(key));
        timers.delete(key);
        const frame = frames.get(key);
        if (frame !== undefined) cancelAnimationFrame(frame);
        frames.delete(key);
    }
    function after(ms: number, fn: () => void, key = 'task') {
        cancel(key);
        timers.set(
            key,
            setTimeout(() => {
                timers.delete(key);
                fn();
            }, ms)
        );
    }
    function tween(update: (progress: number) => void, key = 'motion') {
        cancel(key);
        if (instant()) {
            update(1);
            return;
        }
        const start = performance.now() + token.delay / speed;
        function next(time: number) {
            const t = instant() ? 1 : Math.min(1, Math.max(0, ((time - start) * speed) / duration));
            update(easing(t));
            if (t < 1) frames.set(key, requestAnimationFrame(next));
            else frames.delete(key);
        }
        frames.set(key, requestAnimationFrame(next));
    }
    // Column changes keep the same keyed order, so measure both layouts explicitly.
    async function reflow(container: HTMLElement) {
        if (instant()) return;
        const nodes = Array.from(container.children);
        const from = nodes.map((node) => node.getBoundingClientRect());
        await tick();
        if (!container.isConnected) return;
        nodes.forEach((node, i) => {
            node.getAnimations().forEach((animation) => animation.cancel());
            const to = node.getBoundingClientRect();
            const dx = from[i].left - to.left;
            const dy = from[i].top - to.top;
            const scale = from[i].width / to.width;
            node.animate(
                samples.map((t) => ({
                    transformOrigin: 'top left',
                    transform:
                        'translate(' +
                        dx * (1 - t) +
                        'px,' +
                        dy * (1 - t) +
                        'px) scaleX(' +
                        (1 + (scale - 1) * (1 - t)) +
                        ')'
                })),
                { duration: duration / speed, delay: token.delay / speed, fill: 'backwards' }
            );
        });
    }
    onDestroy(() => {
        timers.forEach((t) => clearTimeout(t));
        frames.forEach((f) => cancelAnimationFrame(f));
    });
    return {
        after,
        cancel,
        tween,
        timing,
        reflow,
        duration,
        style: [
            '--duration:' + duration / speed + 'ms',
            '--delay:' + (duration ? token.delay / speed : 0) + 'ms',
            '--gap-time:' + (duration ? token.stagger / speed : 0) + 'ms',
            '--ease:linear(' + samples.map((v) => v.toFixed(5)).join(',') + ')',
            '--distance:' + token.distance + 'px',
            '--start-scale:' + token.scale / 100,
            '--start-opacity:' + token.opacity / 100
        ].join(';')
    };
}
export type Playback = ReturnType<typeof playback>;
