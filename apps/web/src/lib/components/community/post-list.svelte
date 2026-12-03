<script lang="ts">
    import Image from '@lucide/svelte/icons/image';
    import { Badge } from '$lib/components/ui/badge';
    import { EmptyState } from '$lib/components/ui/empty-state';
    import { Skeleton } from '$lib/components/ui/skeleton';
    import { formatCount, formatPostDate } from '$lib/community/format';
    import type { BoardPost, BoardDensity } from '$lib/community/types';
    let {
        posts,
        density = 'comfortable',
        loading = false,
        now = new Date(),
        emptyTitle = '아직 이야기가 없어요',
        emptyDescription = '첫 번째 이야기를 들려주세요.'
    }: {
        posts: BoardPost[];
        density?: BoardDensity;
        loading?: boolean;
        now?: Date;
        emptyTitle?: string;
        emptyDescription?: string;
    } = $props();
</script>

<div
    data-slot="post-list"
    aria-busy={loading}
    class="border-border bg-background overflow-hidden rounded-xl border"
>
    <div
        aria-hidden="true"
        class="border-border bg-muted/40 text-muted-foreground hidden grid-cols-[minmax(0,1fr)_100px_76px_54px] gap-4 border-b px-5 py-3 text-xs md:grid"
    >
        <span>제목</span><span>글쓴이</span><span class="text-right">작성일</span><span
            class="text-right">조회</span
        >
    </div>
    {#if loading}
        <span class="sr-only" role="status">게시글을 불러오고 있어요.</span>
        <div class="divide-border divide-y" aria-hidden="true">
            {#each [1, 2, 3, 4, 5] as row (row)}
                <div class="flex items-center gap-4 px-5 py-5">
                    <Skeleton class="h-4 flex-1" /><Skeleton class="h-4 w-16" />
                </div>
            {/each}
        </div>
    {:else if posts.length === 0}
        <EmptyState title={emptyTitle} description={emptyDescription} />
    {:else}
        <ul class="divide-border divide-y">
            {#each posts as post (post.id)}
                <li class={post.isNotice ? 'bg-brand-subtle/40' : ''}>
                    <a
                        href={post.href}
                        class="hover:bg-muted/50 grid min-h-11 gap-x-4 gap-y-1.5 px-4 transition-colors md:grid-cols-[minmax(0,1fr)_100px_76px_54px] md:items-center md:px-5"
                        class:py-4={density === 'comfortable'}
                        class:py-2.5={density === 'compact'}
                    >
                        <div class="flex min-w-0 items-center gap-2">
                            {#if post.isNotice}<Badge variant="brand" class="shrink-0 px-1.5"
                                    >공지</Badge
                                >
                            {:else if post.category}<span
                                    class="text-muted-foreground hidden w-7 shrink-0 text-xs sm:inline"
                                    >{post.category}</span
                                >{/if}
                            <span
                                class="text-foreground min-w-0 truncate text-sm"
                                class:font-semibold={post.isNotice}>{post.title}</span
                            >
                            {#if post.hasImages}<Image
                                    class="text-muted-foreground size-3.5 shrink-0"
                                    aria-label="이미지 첨부"
                                />{/if}
                            {#if post.comments > 0}<span
                                    class="bg-info-subtle text-info shrink-0 rounded px-1.5 py-0.5 text-xs font-medium tabular-nums"
                                    ><span class="sr-only">댓글 </span>{formatCount(
                                        post.comments
                                    )}</span
                                >{/if}
                            {#if post.isNew}<span
                                    class="text-warning text-[10px] font-bold"
                                    aria-label="새 글">N</span
                                >{/if}
                        </div>
                        <div
                            class="text-muted-foreground flex min-w-0 items-center gap-2 text-xs md:contents"
                        >
                            <span class="max-w-32 truncate md:max-w-none">{post.author}</span>
                            <time datetime={post.createdAt} class="shrink-0 md:text-right"
                                >{formatPostDate(post.createdAt, now)}</time
                            >
                            <span class="tabular-nums md:text-right"
                                ><span class="md:hidden">조회 </span>{formatCount(post.views)}</span
                            >
                        </div>
                    </a>
                </li>
            {/each}
        </ul>
    {/if}
</div>
