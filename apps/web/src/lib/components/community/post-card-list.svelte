<script lang="ts">
    import { Card, CardContent, CardHeader, CardTitle } from '$lib/components/ui/card';
    import { Badge } from '$lib/components/ui/badge';
    import { formatCount, formatPostDate } from '$lib/community/format';
    import type { BoardPost } from '$lib/community/types';
    let { posts, now = new Date() }: { posts: BoardPost[]; now?: Date } = $props();
    function dateLabel(value: string) {
        const days = Math.floor((now.getTime() - Date.parse(value)) / 86_400_000);
        return days > 0 && days <= 7 ? `${days}일 전` : formatPostDate(value, now);
    }
</script>

<div data-slot="post-card-list" class="space-y-4">
    {#if posts.length === 0}
        <Card class="bg-background">
            <CardContent class="py-12 text-center">
                <p class="text-secondary-foreground">게시글이 없습니다.</p>
            </CardContent>
        </Card>
    {:else}
        {#each posts as post (post.id)}
            <a href={post.href} class="block rounded-xl">
                <Card class="bg-background transition-shadow hover:shadow-md">
                    <CardHeader class="min-w-0">
                        <div
                            class="flex min-w-0 flex-col items-start justify-between gap-3 sm:flex-row sm:gap-4"
                        >
                            <div class="min-w-0 max-w-full flex-1">
                                <CardTitle class="text-foreground mb-2 truncate"
                                    >{post.title}</CardTitle
                                >
                                <div
                                    class="text-secondary-foreground flex flex-wrap items-center gap-2 text-sm"
                                >
                                    <span>{post.author}</span><span aria-hidden="true">•</span>
                                    <time datetime={post.createdAt}
                                        >{dateLabel(post.createdAt)}</time
                                    >
                                    <span aria-hidden="true">•</span><span
                                        >조회 {formatCount(post.views)}</span
                                    >
                                </div>
                            </div>
                            {#if post.tags?.length}
                                <div class="flex min-w-0 max-w-full flex-wrap gap-1 sm:max-w-[40%]">
                                    {#each post.tags.slice(0, 3) as tag (tag)}
                                        <Badge
                                            variant="secondary"
                                            class="max-w-full text-xs"
                                            title={tag}><span class="truncate">{tag}</span></Badge
                                        >
                                    {/each}
                                </div>
                            {/if}
                        </div>
                    </CardHeader>
                    <CardContent>
                        {#if post.excerpt}<p class="text-secondary-foreground mb-4 line-clamp-2">
                                {post.excerpt}
                            </p>{/if}
                        <div class="text-secondary-foreground flex items-center gap-4 text-sm">
                            <span
                                ><span aria-hidden="true">👍</span><span class="sr-only"
                                    >공감
                                </span>{formatCount(post.likes)}</span
                            >
                            <span
                                ><span aria-hidden="true">💬</span><span class="sr-only"
                                    >댓글
                                </span>{formatCount(post.comments)}</span
                            >
                        </div>
                    </CardContent>
                </Card>
            </a>
        {/each}
    {/if}
</div>
