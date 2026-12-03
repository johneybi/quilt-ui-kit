<script lang="ts">
    import { tick } from 'svelte';
    import { CommentThread, CommentComposer } from '$lib/components/community';
    import { Alert } from '$lib/components/ui/alert';
    import type { CommunityComment } from '$lib/community/types';
    import { demoNow, demoComments } from './demo-data';

    let comments = $state<CommunityComment[]>([...demoComments]);
    let content = $state('');
    let replyTarget = $state<CommunityComment | undefined>();
    let likedIds = $state<string[]>([]);
    let message = $state('');
    let now = $state(demoNow);
    let composer: HTMLDivElement;

    async function reply(comment: CommunityComment) {
        replyTarget = comment;
        await tick();
        composer.querySelector('textarea')?.focus();
    }

    function submit(text: string) {
        now = new Date();
        const comment: CommunityComment = {
            id: crypto.randomUUID(),
            author: '나',
            content: text,
            createdAt: now.toISOString(),
            likes: 0,
            depth: replyTarget ? Math.min((replyTarget.depth ?? 0) + 1, 2) : 0
        };
        if (replyTarget) {
            const index = comments.findIndex((item) => item.id === replyTarget?.id);
            let insertion = index + 1;
            while (
                insertion < comments.length &&
                (comments[insertion].depth ?? 0) > (replyTarget.depth ?? 0)
            )
                insertion++;
            comments.splice(insertion, 0, comment);
        } else comments.push(comment);
        content = '';
        replyTarget = undefined;
        message = '댓글이 프리뷰에 등록되었어요.';
    }
</script>

<div class="space-y-5">
    <div class="flex items-center gap-2">
        <h3 class="text-base font-medium">댓글</h3>
        <span class="text-secondary-foreground text-sm">{comments.length}</span>
    </div>
    <CommentThread
        {comments}
        {now}
        onreply={reply}
        {likedIds}
        onlike={(comment) => {
            likedIds = likedIds.includes(comment.id)
                ? likedIds.filter((id) => id !== comment.id)
                : [...likedIds, comment.id];
        }}
    />
    <div bind:this={composer}>
        <CommentComposer
            bind:value={content}
            replyTo={replyTarget?.author}
            oncancel={() => (replyTarget = undefined)}
            onsubmit={submit}
        />
    </div>
    {#if message}<Alert variant="success" title={message} />{/if}
    <p class="text-muted-foreground text-xs leading-relaxed">
        댓글과 공감은 이 프리뷰에서만 적용돼요. 새로고침하면 처음 상태로 돌아갑니다.
    </p>
</div>
