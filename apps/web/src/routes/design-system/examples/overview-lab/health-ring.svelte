<script lang="ts">
    import { Tween } from 'svelte/motion';
    import { onMount } from 'svelte';
    import AnimatedNumber from './animated-number.svelte';
    import type { HealthPart } from './lab-data';

    let {
        score,
        parts,
        compact = false,
        revealKey = 0
    }: {
        score: number;
        parts: HealthPart[];
        compact?: boolean;
        revealKey?: number;
    } = $props();

    const RADIUS = 50;
    const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
    let reducedMotion = $state(false);

    function expoOut(t: number) {
        return t >= 1 ? 1 : 1 - 2 ** (-10 * t);
    }

    const progress = new Tween(0, { duration: 1150, easing: expoOut });

    onMount(() => {
        reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });

    $effect(() => {
        void revealKey;
        const target = Math.max(0, Math.min(100, score));
        if (reducedMotion) {
            progress.set(target, { duration: 0 });
            return;
        }
        progress.set(0, { duration: 0 });
        progress.set(target, { duration: 1150, easing: expoOut });
    });

    const dashOffset = $derived(CIRCUMFERENCE * (1 - progress.current / 100));

    function pillClass(tone: HealthPart['tone']) {
        if (tone === 'good') return 'bg-(--lab-good-soft) text-(--lab-good)';
        if (tone === 'warn') return 'bg-(--lab-warn-soft) text-(--lab-warn)';
        return 'bg-(--lab-accent-soft) text-(--lab-accent-text)';
    }
</script>

<div class="flex items-center {compact ? 'gap-5' : 'gap-4 sm:gap-5'}">
    <div class="relative shrink-0 {compact ? 'size-24' : 'size-[116px]'}">
        <svg viewBox="0 0 120 120" class="size-full -rotate-90" aria-hidden="true">
            <circle
                cx="60"
                cy="60"
                r={RADIUS}
                fill="none"
                stroke="var(--lab-well)"
                stroke-width="10.5"
            />
            <circle
                cx="60"
                cy="60"
                r={RADIUS}
                fill="none"
                stroke="var(--lab-accent)"
                stroke-width="10.5"
                stroke-linecap="round"
                stroke-dasharray={CIRCUMFERENCE}
                stroke-dashoffset={dashOffset}
                class="ring-arc"
            />
        </svg>
        <div class="absolute inset-0 grid place-content-center place-items-center leading-none">
            <AnimatedNumber
                value={score}
                class="font-bold tracking-tight {compact ? 'text-2xl' : 'text-[30px]'}"
            />
            <span class="text-muted-foreground mt-1 text-[11px] font-semibold">/ 100점</span>
        </div>
    </div>

    <ul class="grid min-w-0 flex-1 gap-2.5">
        {#each parts as part (part.label)}
            <li class="flex items-center justify-between gap-2 text-[13px]">
                <span class="text-muted-foreground truncate font-medium">{part.label}</span>
                <span
                    class="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums {pillClass(
                        part.tone
                    )}"
                >
                    {part.value}
                </span>
            </li>
        {/each}
    </ul>
</div>

<style>
    .ring-arc {
        filter: drop-shadow(0 3px 8px color-mix(in oklab, var(--lab-accent) 34%, transparent));
    }
</style>
