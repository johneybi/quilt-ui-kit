<script lang="ts">
    import ChevronLeft from '@lucide/svelte/icons/chevron-left';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import { Button } from '$lib/components/ui/button';
    import { getPageItems, normalizePage } from '$lib/community/pagination';
    let {
        page = 1,
        totalPages = 1,
        onpagechange,
        hrefForPage,
        label = '게시글 페이지'
    }: {
        page?: number;
        totalPages?: number;
        onpagechange?: (page: number) => void;
        hrefForPage?: (page: number) => string;
        label?: string;
    } = $props();
    let current = $derived(normalizePage(page, totalPages));
    let items = $derived(getPageItems(current, totalPages));
</script>

{#if totalPages > 1}
    <nav
        aria-label={label}
        class="flex flex-wrap items-center justify-center gap-1"
        data-slot="pagination"
    >
        <Button
            variant="ghost"
            size="icon"
            class="size-11"
            aria-label="이전 페이지"
            disabled={current === 1}
            href={hrefForPage?.(current - 1)}
            onclick={() => onpagechange?.(current - 1)}
        >
            <ChevronLeft aria-hidden="true" />
        </Button>
        {#each items as item (item)}
            {#if typeof item === 'number'}
                <Button
                    variant={current === item ? 'default' : 'ghost'}
                    size="icon"
                    class="size-11 tabular-nums"
                    aria-label={`${item}페이지`}
                    aria-current={current === item ? 'page' : undefined}
                    href={hrefForPage?.(item)}
                    onclick={() => onpagechange?.(item)}>{item}</Button
                >
            {:else}<span class="text-muted-foreground px-1" aria-hidden="true">…</span>{/if}
        {/each}
        <Button
            variant="ghost"
            size="icon"
            class="size-11"
            aria-label="다음 페이지"
            disabled={current === totalPages}
            href={hrefForPage?.(current + 1)}
            onclick={() => onpagechange?.(current + 1)}
        >
            <ChevronRight aria-hidden="true" />
        </Button>
    </nav>
{/if}
