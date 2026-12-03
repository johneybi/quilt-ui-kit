<script lang="ts">
    import Search from '@lucide/svelte/icons/search';
    import { Input } from '$lib/components/ui/input';
    import { Button } from '$lib/components/ui/button';
    import { PillTabs } from '$lib/components/ui/pill-tabs';
    import type { BoardSort } from '$lib/community/types';
    let {
        query = $bindable(''),
        category = $bindable('전체'),
        sort = $bindable<BoardSort>('latest'),
        categories = ['전체'],
        onsearch
    }: {
        query?: string;
        category?: string;
        sort?: BoardSort;
        categories?: string[];
        onsearch?: () => void;
    } = $props();
</script>

<div data-slot="board-toolbar" class="space-y-4">
    <PillTabs
        items={categories.map((item) => ({ id: item, label: item }))}
        bind:value={category}
        label="게시글 분류"
        onchange={() => onsearch?.()}
    />
    <div class="flex flex-wrap items-center gap-2">
        <form
            role="search"
            aria-label="게시글 검색"
            class="flex min-w-0 flex-1 items-center gap-2"
            onsubmit={(event) => {
                event.preventDefault();
                onsearch?.();
            }}
        >
            <div class="relative min-w-0 flex-1">
                <Search
                    class="text-muted-foreground pointer-events-none absolute left-3 top-3.5 size-4"
                    aria-hidden="true"
                />
                <Input
                    type="search"
                    bind:value={query}
                    aria-label="제목 또는 글쓴이 검색"
                    placeholder="제목 또는 글쓴이 검색"
                    class="pl-9"
                />
            </div>
            <Button type="submit" variant="outline" class="min-h-11">검색</Button>
        </form>
        <select
            bind:value={sort}
            aria-label="게시글 정렬"
            onchange={() => onsearch?.()}
            class="border-input bg-background min-h-11 rounded-md border px-3 text-sm"
        >
            <option value="latest">최신순</option><option value="popular">공감순</option><option
                value="comments">댓글순</option
            >
        </select>
    </div>
</div>
