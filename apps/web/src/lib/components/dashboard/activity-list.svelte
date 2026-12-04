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
                class="hover:bg-muted/50 min-w-0 items-center gap-2 py-[calc(var(--stack-gap)*0.8)] text-sm hover:no-underline md:gap-3 [&>svg]:hidden"
            >
                <span
                    class="grid size-8 shrink-0 place-items-center rounded-full md:size-9 {item.reversal
                        ? 'bg-muted text-muted-foreground'
                        : 'bg-info/5 text-info'}"
                >
                    {#if item.reversal}<RotateCcw size={17} />{:else}<ShoppingBag size={17} />{/if}
                </span>
                <span class="min-w-0 flex-1">
                    <span class="block font-semibold">{item.title}</span>
                    <span class="text-muted-foreground mt-0.5 block truncate text-xs"
                        >{item.subtitle}</span
                    >
                </span>
                <span class="font-semibold tabular-nums">{item.value}</span>
            </Accordion.Trigger>
            <Accordion.Content class="text-muted-foreground pl-10 md:pl-12"
                >{item.detail}</Accordion.Content
            >
        </Accordion.Item>
    {/each}
</Accordion.Root>
