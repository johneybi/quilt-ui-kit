<script lang="ts">
    import { Avatar } from '$lib/components/ui/avatar';
    import { Badge } from '$lib/components/ui/badge';
    import { Button } from '$lib/components/ui/button';
    import { EmptyState } from '$lib/components/ui/empty-state';
    import { formatCount, formatPostDate } from '$lib/community/format';
    import type { CommunityComment } from '$lib/community/types';
    let {
        comments,
        now = new Date(),
        onreply,
        onlike,
        likedIds = []
    }: {
        comments: CommunityComment[];
        now?: Date;
        onreply?: (comment: CommunityComment) => void;
        onlike?: (comment: CommunityComment) => void;
        likedIds?: string[];
    } = $props();
    function dateLabel(value: string) {
        return onreply || onlike
            ? formatPostDate(value, now)
            : new Date(value).toLocaleString('ko-KR', {
                  timeZone: 'Asia/Seoul',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
              });
    }
</script>

{#if comments.length === 0}
    <EmptyState title="댓글이 없습니다." description="첫 댓글을 기다리고 있습니다." />
{:else}
    <ul data-slot="comment-thread">
        {#each comments as comment (comment.id)}
            <li
                class="border-border border-b py-2 last:border-none"
                style:margin-left={`min(${Math.min(Math.max(comment.depth ?? 0, 0), 2) * 1.25}rem, 10vw)`}
            >
                {#if comment.deleted}
                    <p class="text-secondary-foreground py-2 text-sm">삭제된 댓글입니다.</p>
                {:else}
                    <div class="mb-2 flex flex-wrap items-center gap-4">
                        <div class="flex min-w-0 items-center gap-2">
                            <Avatar name={comment.author} />
                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-2">
                                    <p class="text-foreground font-medium">{comment.author}</p>
                                    {#if comment.isAuthor}<Badge
                                            variant="secondary"
                                            class="px-1.5 text-[10px]">글쓴이</Badge
                                        >{/if}
                                </div>
                                <time
                                    datetime={comment.createdAt}
                                    class="text-secondary-foreground text-sm"
                                    >{dateLabel(comment.createdAt)}</time
                                >
                            </div>
                        </div>
                        <div class="text-secondary-foreground ml-auto flex gap-4 text-sm">
                            {#if onlike}
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    class="min-h-11"
                                    aria-label={`${comment.author} 댓글 공감`}
                                    aria-pressed={likedIds.includes(comment.id)}
                                    onclick={() => onlike(comment)}
                                >
                                    <span aria-hidden="true">👍</span>{formatCount(
                                        (comment.likes ?? 0) +
                                            (likedIds.includes(comment.id) ? 1 : 0)
                                    )}
                                </Button>
                            {:else}<span
                                    ><span aria-hidden="true">👍</span><span class="sr-only"
                                        >공감
                                    </span>{formatCount(comment.likes ?? 0)}</span
                                >{/if}
                        </div>
                    </div>
                    <div class="whitespace-pre-wrap break-words">{comment.content}</div>
                    {#if onreply}<Button
                            variant="ghost"
                            size="sm"
                            class="mt-1 min-h-11"
                            onclick={() => onreply(comment)}>답글</Button
                        >{/if}
                {/if}
            </li>
        {/each}
    </ul>
{/if}
