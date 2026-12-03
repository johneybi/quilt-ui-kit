<script lang="ts">
    import AlignJustify from '@lucide/svelte/icons/align-justify';
    import List from '@lucide/svelte/icons/list';
    import { BoardToolbar, PostList, PostCardList } from '$lib/components/community';
    import { Button } from '$lib/components/ui/button';
    import { Pagination } from '$lib/components/ui/pagination';
    import { normalizePage } from '$lib/community/pagination';
    import type { BoardDensity, BoardSort } from '$lib/community/types';
    import { demoNow, demoPosts } from './demo-data';

    let query = $state('');
    let category = $state('전체');
    let sort = $state<BoardSort>('latest');
    let density = $state<BoardDensity>('compact');
    let layout = $state('cards');
    let page = $state(1);
    let previewState = $state<'ready' | 'loading' | 'empty'>('ready');
    const pageSize = 8;
    let filtered = $derived.by(() => {
        const keyword = query.trim().toLocaleLowerCase('ko-KR');
        const result = demoPosts.filter(
            (post) =>
                (category === '전체' || post.category === category) &&
                (!keyword ||
                    `${post.title} ${post.author}`.toLocaleLowerCase('ko-KR').includes(keyword))
        );
        return result.sort(
            (a, b) =>
                Number(!!b.isNotice) - Number(!!a.isNotice) ||
                (sort === 'popular'
                    ? b.likes - a.likes
                    : sort === 'comments'
                      ? b.comments - a.comments
                      : Date.parse(b.createdAt) - Date.parse(a.createdAt))
        );
    });
    let totalPages = $derived(Math.ceil(filtered.length / pageSize));
    let current = $derived(normalizePage(page, totalPages));
    let visible = $derived(filtered.slice((current - 1) * pageSize, current * pageSize));
    let previousFilters = '';
    $effect(() => {
        const filters = JSON.stringify([query, category, sort]);
        if (filters !== previousFilters) {
            previousFilters = filters;
            page = 1;
        }
    });
</script>

<div id="board-preview" class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h3 class="text-base font-semibold">자유게시판</h3>
            <p class="text-secondary-foreground mt-1 text-xs">현재 게시판의 카드 목록</p>
        </div>
        <div role="group" aria-label="목록 간격" class="border-border flex rounded-lg border p-1">
            <Button
                variant={layout === 'cards' ? 'default' : 'ghost'}
                class="min-h-11"
                size="sm"
                aria-pressed={layout === 'cards'}
                onclick={() => (layout = 'cards')}><List class="size-4" />카드 목록</Button
            >
            <Button
                variant={layout === 'rows' ? 'default' : 'ghost'}
                class="min-h-11"
                size="sm"
                aria-pressed={layout === 'rows'}
                onclick={() => (layout = 'rows')}><AlignJustify class="size-4" />촘촘하게</Button
            >
        </div>
    </div>
    <BoardToolbar
        bind:query
        bind:category
        bind:sort
        categories={[
            '전체',
            ...new Set(
                demoPosts.map((post) => post.category).filter((item): item is string => !!item)
            )
        ]}
        onsearch={() => (page = 1)}
    />
    <div class="flex flex-wrap items-center justify-between gap-2">
        <p role="status" class="text-muted-foreground text-xs">
            {previewState === 'empty' ? 0 : filtered.length}개의 이야기
        </p>
        <div role="group" aria-label="목록 상태" class="flex gap-1">
            {#each [{ value: 'ready', label: '기본' }, { value: 'loading', label: '로딩' }, { value: 'empty', label: '빈 목록' }] as state (state.value)}
                <Button
                    variant={previewState === state.value ? 'secondary' : 'ghost'}
                    size="sm"
                    class="min-h-11 px-2 text-xs"
                    aria-pressed={previewState === state.value}
                    onclick={() => (previewState = state.value as typeof previewState)}
                    >{state.label}</Button
                >
            {/each}
        </div>
    </div>
    {#if layout === 'cards' && previewState === 'ready' && visible.length > 0}
        <PostCardList posts={visible} now={demoNow} />
    {:else}<PostList
            posts={previewState === 'empty' ? [] : visible}
            {density}
            loading={previewState === 'loading'}
            now={demoNow}
            emptyTitle={query ? '검색 결과가 없어요' : '아직 이야기가 없어요'}
            emptyDescription={query
                ? '다른 검색어나 분류로 다시 찾아보세요.'
                : '첫 번째 이야기로 대화를 시작해 보세요.'}
        />{/if}
    {#if previewState === 'ready'}<Pagination
            page={current}
            {totalPages}
            onpagechange={(value) => (page = value)}
        />{/if}
    {#if query || category !== '전체'}<div class="text-center">
            <Button
                variant="ghost"
                size="sm"
                onclick={() => {
                    query = '';
                    category = '전체';
                }}>검색 초기화</Button
            >
        </div>{/if}
</div>
