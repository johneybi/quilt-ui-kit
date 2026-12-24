<script lang="ts">
    import { Tween, prefersReducedMotion } from 'svelte/motion';
    import { cubicOut } from 'svelte/easing';

    let {
        value,
        unit = '',
        duration = 680,
        class: className = '',
        unitClass = ''
    }: {
        value: number;
        unit?: string;
        duration?: number;
        class?: string;
        unitClass?: string;
    } = $props();

    // 첫 페인트부터 부드럽게 목표값으로 보간한다.
    const tween = new Tween(0, { duration: 680, easing: cubicOut });

    $effect(() => {
        const target = value;
        tween.set(target, {
            duration: prefersReducedMotion.current ? 0 : duration,
            easing: cubicOut
        });
    });
</script>

<span class="tabular-nums {className}"
    >{Math.round(tween.current).toLocaleString('ko-KR')}{#if unit}<span
            class="ml-0.5 text-[0.58em] font-semibold tracking-normal opacity-75 {unitClass}"
            >{unit}</span
        >{/if}</span
>
