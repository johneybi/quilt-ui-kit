<script lang="ts">
    import { resolve } from '$app/paths';
    import { PostCardList } from '$lib/components/community';
    import { Card, CardContent } from '$lib/components/ui/card';
    import { Pagination } from '$lib/components/ui/pagination';
    import type { BoardPost } from '$lib/community/types';
    import type { PageData } from './$types';

    let { data }: { data: PageData } = $props();
    let posts = $derived(
        data.posts.map(
            (post): BoardPost => ({
                id: post.id,
                title: post.title,
                href: resolve('/free/[id]', { id: post.id }),
                author: post.author,
                createdAt: post.created_at,
                views: post.views,
                likes: post.likes,
                comments: post.comments_count,
                excerpt: post.content,
                tags: post.tags
            })
        )
    );
    function pageHref(page: number) {
        return `/free?page=${page}&limit=${data.pagination.limit}`;
    }
</script>

<svelte:head><title>자유게시판 | Quilt</title></svelte:head>

<div class="mx-auto px-3 pt-4 md:px-0">
    <div class="mb-8">
        <h1 class="text-foreground mb-2 text-3xl font-bold">자유게시판</h1>
        <p class="text-secondary-foreground">Quilt 커뮤니티의 자유로운 소통 공간입니다.</p>
    </div>
    {#if data.error}
        <Card class="border-destructive mb-6"
            ><CardContent class="pt-6"
                ><p role="alert" class="text-destructive text-center">{data.error}</p></CardContent
            ></Card
        >
    {/if}
    <PostCardList {posts} />
    {#if data.pagination.totalPages > 1}
        <div class="mt-8">
            <Pagination
                page={data.pagination.page}
                totalPages={data.pagination.totalPages}
                hrefForPage={pageHref}
            />
        </div>
        <p class="text-secondary-foreground mt-4 text-center text-sm">
            전체 {data.pagination.total.toLocaleString()}개 중 {data.pagination.page} / {data
                .pagination.totalPages} 페이지
        </p>
    {/if}
</div>
