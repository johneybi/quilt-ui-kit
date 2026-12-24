<script lang="ts">
    import { onMount } from 'svelte';
    import { formatWon, type ProductRank } from './lab-data';

    let {
        rows,
        revealKey = 0
    }: {
        rows: ProductRank[];
        revealKey?: number;
    } = $props();

    let mounted = $state(false);
    const maxAmount = $derived(Math.max(1, ...rows.map((r) => r.amount)));

    onMount(() => {
        requestAnimationFrame(() => {
            mounted = true;
        });
    });

    $effect(() => {
        void revealKey;
        mounted = false;
        const id = requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                mounted = true;
            });
        });
        return () => cancelAnimationFrame(id);
    });
</script>

<ul class="grid gap-1.5">
    {#each rows as row, index (row.id)}
        {@const ratio = Math.max(0.08, row.amount / maxAmount)}
        <li
            class="hover:bg-(--lab-card-2) group -mx-2 rounded-2xl px-2.5 py-2.5 transition-colors duration-200"
        >
            <div class="flex items-baseline justify-between gap-3">
                <div class="flex min-w-0 items-center gap-2.5">
                    <span
                        class="grid size-5 shrink-0 place-items-center rounded-md text-[11px] font-bold tabular-nums {index ===
                        0
                            ? 'bg-(--lab-accent-soft) text-(--lab-accent-text)'
                            : 'bg-(--lab-well) text-muted-foreground'}"
                    >
                        {index + 1}
                    </span>
                    <div class="min-w-0">
                        <p class="text-foreground truncate text-[13.5px] font-semibold">
                            {row.name}
                        </p>
                        <p class="text-muted-foreground text-[11.5px]">
                            {row.category} · {row.orders}건
                        </p>
                    </div>
                </div>
                <strong class="text-foreground shrink-0 text-[13.5px] font-bold tabular-nums">
                    {formatWon(row.amount)}
                </strong>
            </div>

            <div class="bg-(--lab-well) mt-2 h-2 w-full overflow-hidden rounded-full">
                <div
                    class="rank-bar-fill h-full origin-left rounded-full"
                    style:transform="scaleX({mounted ? ratio : 0})"
                    style:transition-delay="{120 + index * 65}ms"
                    style:opacity={index === 0 ? 1 : Math.max(0.38, 0.85 - index * 0.16)}
                ></div>
            </div>
        </li>
    {/each}
</ul>

<style>
    .rank-bar-fill {
        background: var(--lab-accent);
        transition: transform 820ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    @media (prefers-reduced-motion: reduce) {
        .rank-bar-fill {
            transition: none;
        }
    }
</style>
