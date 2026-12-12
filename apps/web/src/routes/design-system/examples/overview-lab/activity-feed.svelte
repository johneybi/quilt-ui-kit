<script lang="ts">
    import * as Accordion from '$lib/components/ui/accordion';
    import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
    import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
    import { formatWon, type ActivityItem } from './lab-data';

    let {
        items
    }: {
        items: ActivityItem[];
    } = $props();
</script>

<Accordion.Root type="single" class="grid grid-cols-1 gap-1">
    {#each items as item (item.id)}
        {@const isRefund = item.amount < 0}
        <Accordion.Item value={item.id} class="min-w-0 border-b-0">
            <Accordion.Trigger
                class="hover:bg-(--lab-card-2) group -mx-2 flex w-[calc(100%+1rem)] min-w-0 items-center gap-2 rounded-2xl px-2.5 py-2.5 text-left transition-all duration-200 hover:no-underline active:scale-[0.99] sm:gap-3"
            >
                <span
                    class="grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-200 {isRefund
                        ? 'bg-(--lab-bad-soft) text-(--lab-bad)'
                        : 'bg-(--lab-accent-soft) text-(--lab-accent-text) group-hover:bg-(--lab-accent) group-hover:text-(--lab-accent-ink)'}"
                >
                    {#if isRefund}
                        <RotateCcw class="size-4" strokeWidth={2} />
                    {:else}
                        <ShoppingBag class="size-4" strokeWidth={2} />
                    {/if}
                </span>

                <span class="min-w-0 flex-1">
                    <span class="text-foreground block truncate text-[13.5px] font-semibold">
                        {item.name}님이 {isRefund ? '환불했어요' : '주문했어요'}
                    </span>
                    <span class="text-muted-foreground mt-0.5 block truncate text-xs">
                        {item.time} · {item.item}
                    </span>
                </span>

                <span
                    class="shrink-0 text-[13.5px] font-bold tabular-nums {isRefund
                        ? 'text-(--lab-bad)'
                        : 'text-foreground'}"
                >
                    {isRefund ? '−' : '+'}{formatWon(Math.abs(item.amount))}
                </span>
            </Accordion.Trigger>

            <Accordion.Content class="px-1 pb-2 pt-0.5">
                <div
                    class="bg-(--lab-card-2) text-muted-foreground ml-11 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                    style:box-shadow="inset 0 0 0 1px var(--lab-line)"
                >
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="text-foreground font-semibold">{item.item}</span>
                        <span
                            class="rounded-full px-2 py-0.5 text-[11px] font-semibold {isRefund
                                ? 'bg-(--lab-bad-soft) text-(--lab-bad)'
                                : 'bg-(--lab-good-soft) text-(--lab-good)'}"
                        >
                            {item.status}
                        </span>
                    </div>
                    <p class="mt-1 tabular-nums">
                        주문번호 {item.id} · 결제수단 {item.method}
                    </p>
                </div>
            </Accordion.Content>
        </Accordion.Item>
    {/each}
</Accordion.Root>
