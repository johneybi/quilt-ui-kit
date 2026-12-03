<script lang="ts">
    import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
    import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
    import * as Accordion from '$lib/components/ui/accordion';
    let {
        items
    }: {
        items: {
            id: string;
            title: string;
            subtitle: string;
            value: string;
            detail: string;
            reversal: boolean;
        }[];
    } = $props();
</script>

<Accordion.Root type="single">
    {#each items as item (item.id)}
        <Accordion.Item value={item.id} class="border-border/70">
            <Accordion.Trigger
                class="hover:bg-muted/50 py-(--stack-gap) min-w-0 items-center gap-2 text-base hover:no-underline md:gap-3 [&>svg]:hidden"
            >
                <span
                    class="grid size-10 shrink-0 place-items-center rounded-full lg:size-12 {item.reversal
                        ? 'bg-rose-500/10 text-rose-500'
                        : 'bg-info/10 text-info'}"
                >
                    {#if item.reversal}<RotateCcw size={21} />{:else}<ShoppingBag size={21} />{/if}
                </span>
                <span class="min-w-0 flex-1">
                    <span class="block font-bold lg:text-lg">{item.title}</span>
                    <span class="text-muted-foreground mt-1 block truncate text-sm"
                        >{item.subtitle}</span
                    >
                </span>
                <span class="font-bold tabular-nums lg:text-lg">{item.value}</span>
            </Accordion.Trigger>
            <Accordion.Content class="text-muted-foreground pl-12 md:pl-16"
                >{item.detail}</Accordion.Content
            >
        </Accordion.Item>
    {/each}
</Accordion.Root>
