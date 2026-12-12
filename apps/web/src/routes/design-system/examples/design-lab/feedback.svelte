<script lang="ts">
    import type { PreviewProps } from './previews';
    import { Skeleton } from '$lib/components/ui/skeleton';
    import Sparkline from '../overview-lab/sparkline.svelte';
    import Check from '@lucide/svelte/icons/check';
    import { demoPosts } from '$lib/components/design-system/demo-data';
    let { name, variant, contextual }: PreviewProps = $props();
    let loading = $state(true);
    let amount = $state(72);
    let week = $state(0);
    const series = [
        [29, 38, 34, 53, 43, 47, 65, 60, 73, 68, 89],
        [60, 41, 57, 42, 51, 39, 48, 32, 48, 36, 42]
    ];
    const values = $derived(series[week]);
    const points = $derived(values.map((v, i) => i * 18 + ',' + (100 - v)).join(' '));
</script>

<div class="feedback" data-v={variant}>
    {#if name === '스켈레톤'}
        <div class="skeleton" aria-busy={loading}>
            {#if loading}
                {#if variant === 1}<Skeleton class="h-24 rounded-xl" />{/if}
                {#each variant === 0 ? [1, 2, 3] : [1] as i (i)}
                    <div class="placeholder">
                        {#if variant === 0}<Skeleton class="size-10 shrink-0 rounded-full" />{/if}
                        <div class="grid grow gap-2">
                            <Skeleton class="h-3 w-4/5" /><Skeleton class="h-3 w-1/2" />
                            {#if variant === 2}<Skeleton class="h-3 w-full" /><Skeleton
                                    class="h-3 w-2/3"
                                />{/if}
                        </div>
                    </div>
                {/each}
            {:else}
                {#each demoPosts.slice(0, variant === 0 ? 3 : 1) as post (post.id)}
                    <div class="grid gap-1">
                        <strong>{post.title}</strong><small>{post.author}</small>
                        {#if variant === 2}<p>{post.excerpt}</p>{/if}
                    </div>
                {/each}
            {/if}
        </div>
        <button onclick={() => (loading = !loading)}
            >{loading ? '내용 보기' : '다시 불러오기'}</button
        >
    {:else if name === '로더'}
        <div class="loader" role="status" aria-label={loading ? '동기화 중' : '동기화 완료'}>
            {#if !loading}<Check size={28} />
            {:else if variant === 0}<span class="spinner"></span>
            {:else if variant === 1}<span class="ball"></span><span class="ball"></span><span
                    class="ball"
                ></span>
            {:else}<span class="rail"><span></span></span>{/if}
        </div>
        {#if contextual}<p>
                {loading ? '파일을 동기화하고 있어요' : '모든 파일을 동기화했어요'}
            </p>{/if}
        <button onclick={() => (loading = !loading)}>{loading ? '완료' : '다시 시작'}</button>
    {:else if name === '스파크라인'}
        {#if contextual}<strong>{values.at(-1)?.toLocaleString()}명</strong>{/if}
        <div class="spark" role="img" aria-label={'방문자 추이 ' + values.join(', ')}>
            {#if variant === 0}<Sparkline {values} width={180} height={70} color="var(--blue)" />
            {:else}
                <svg width="180" height="90" viewBox="-4 0 188 94" aria-hidden="true">
                    {#if variant === 2}<polygon
                            points={'0,94 ' + points + ' 180,94'}
                            fill="var(--wash)"
                        />{/if}
                    <polyline
                        {points}
                        stroke="var(--blue)"
                        stroke-width="3"
                        fill="none"
                        stroke-linejoin="round"
                        stroke-linecap="round"
                    />
                </svg>
            {/if}
        </div>
        <button onclick={() => (week = 1 - week)}>{week ? '지난주' : '이번 주'}</button>
    {:else}
        {#if contextual}<small
                >{name === '진행 막대'
                    ? 'quilt-design.pdf · 24 MB'
                    : name === '링 지표'
                      ? '목표 100건'
                      : '주문 ' + amount + '건'}</small
            >{/if}
        {#if name === '링 지표'}
            <div class="ring" class:half={variant === 2}>
                <svg
                    width="132"
                    height={variant === 2 ? 70 : 132}
                    viewBox={variant === 2 ? '0 0 132 70' : '0 0 132 132'}
                    aria-hidden="true"
                >
                    {#each [false, true] as filled (filled)}
                        <path
                            d={variant === 2
                                ? 'M 10 66 A 56 56 0 0 1 122 66'
                                : 'M 66 10 A 56 56 0 1 1 65.99 10'}
                            pathLength="100"
                            stroke={filled ? 'var(--blue)' : 'var(--line)'}
                            stroke-width={variant === 1 ? 6 : 12}
                            stroke-linecap="round"
                            stroke-dasharray={filled ? amount + ' 100' : undefined}
                            opacity={filled && amount === 0 ? 0 : 1}
                            fill="none"
                        />
                    {/each}
                </svg><output>{amount}%</output>
            </div>
        {:else}
            <output>{amount}%</output>
            <div
                class="meter"
                class:bar={name === '단일 세로 막대'}
                role="progressbar"
                aria-label={name}
                aria-valuenow={amount}
            >
                <span style:--fill={amount + '%'}></span>
            </div>
        {/if}
        <input type="range" aria-label="진행률 조절" bind:value={amount} min="0" max="100" />
    {/if}
</div>

<style>
    .feedback {
        width: min(100%, 280px);
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        justify-items: center;
        gap: 18px;
        font-size: 14px;
    }
    small,
    button {
        color: var(--muted-foreground);
        font-size: 12px;
    }
    button {
        padding: 7px 13px;
        border-radius: 9px;
        background: var(--surface-solid);
        box-shadow: 0 0 0 1px var(--line);
        font-weight: 550;
    }
    button:hover {
        background: var(--wash);
        color: var(--ink-blue);
    }
    .skeleton {
        display: grid;
        width: 100%;
        gap: 16px;
    }
    .skeleton :global(.animate-pulse) {
        background: color-mix(in srgb, var(--foreground) 12%, transparent);
    }
    .placeholder,
    .loader {
        display: flex;
        align-items: center;
        gap: 12px;
    }
    .loader {
        gap: 6px;
        color: var(--blue);
        min-height: 40px;
    }
    .spinner {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 3px solid var(--wash);
        border-top-color: var(--blue);
        animation: spin 0.85s linear infinite;
    }
    .ball {
        width: 8px;
        height: 8px;
        background: var(--blue);
        border-radius: 50%;
        animation: bounce 0.92s ease-in-out infinite alternate;
    }
    .ball:nth-child(2) {
        animation-delay: -0.3s;
    }
    .ball:nth-child(3) {
        animation-delay: -0.6s;
    }
    .rail,
    .meter {
        overflow: hidden;
        background: var(--line);
        border-radius: 10px;
        width: 100%;
        height: 9px;
    }
    .rail {
        width: 106px;
        height: 5px;
    }
    .rail span,
    .meter span {
        display: block;
        background: var(--blue);
        height: 100%;
        width: var(--fill, 40%);
        border-radius: inherit;
    }
    .rail span {
        animation: slide 1s ease-in-out infinite alternate;
    }
    [data-v='1'] .meter {
        height: 4px;
    }
    [data-v='2'] .meter:not(.bar) {
        mask: repeating-linear-gradient(to right, black 0 9%, transparent 9% 10%);
    }
    .meter.bar {
        width: 44px;
        height: 136px;
        display: flex;
        align-items: end;
        position: relative;
        border-radius: 9px 9px 0 0;
    }
    .bar span {
        width: 100%;
        height: var(--fill);
    }
    [data-v='1'] .meter.bar {
        border-radius: 0;
        height: 136px;
    }
    [data-v='2'] .bar::before {
        position: absolute;
        inset: 20% 0 auto;
        content: '';
        border-top: 2px dashed var(--foreground);
    }
    .ring {
        display: grid;
        place-items: center;
    }
    .ring > * {
        grid-area: 1/1;
    }
    .half output {
        align-self: end;
    }
    output,
    strong {
        font-size: 21px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
    }
    input {
        accent-color: var(--blue);
        width: min(100%, 145px);
        height: 24px;
        cursor: pointer;
    }
    @keyframes spin {
        to {
            transform: rotate(360deg);
        }
    }
    @keyframes bounce {
        from {
            transform: translateY(3px);
            opacity: 0.4;
        }
        to {
            transform: translateY(-4px);
        }
    }
    @keyframes slide {
        to {
            transform: translateX(150%);
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .feedback :global(.animate-pulse),
        .spinner,
        .ball,
        .rail span {
            animation: none;
        }
    }
</style>
