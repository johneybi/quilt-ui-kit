<script lang="ts">
    import X from '@lucide/svelte/icons/x';
    import { Button } from '$lib/components/ui/button';
    import { Textarea } from '$lib/components/ui/textarea';
    let {
        value = $bindable(''),
        replyTo,
        disabled = false,
        submitting = false,
        onsubmit,
        oncancel,
        maxLength = 1000
    }: {
        value?: string;
        replyTo?: string;
        disabled?: boolean;
        submitting?: boolean;
        onsubmit: (content: string) => void | Promise<void>;
        oncancel?: () => void;
        maxLength?: number;
    } = $props();
    const id = $props.id();
</script>

<form
    data-slot="comment-composer"
    class="border-border bg-muted/30 space-y-3 rounded-xl border p-4"
    onsubmit={async (event) => {
        event.preventDefault();
        if (!disabled && !submitting && value.trim() && value.length <= maxLength)
            await onsubmit(value.trim());
    }}
>
    {#if replyTo}<div class="text-brand flex items-center justify-between gap-2 text-sm">
            <span>{replyTo}님에게 답글 남기기</span><Button
                variant="ghost"
                size="icon"
                aria-label="답글 취소"
                onclick={oncancel}><X aria-hidden="true" /></Button
            >
        </div>{/if}
    <label for={id} class="block text-sm font-semibold">{replyTo ? '답글 작성' : '댓글 작성'}</label
    >
    <Textarea
        {id}
        bind:value
        maxlength={maxLength}
        disabled={disabled || submitting}
        aria-describedby={`${id}-hint`}
        placeholder="서로를 존중하는 따뜻한 이야기를 나눠주세요."
        class="min-h-24"
    />
    <div class="flex items-center justify-between gap-3">
        <span id={`${id}-hint`} class="text-muted-foreground text-xs tabular-nums"
            >{value.length} / {maxLength}</span
        >
        <Button
            type="submit"
            class="min-h-11"
            disabled={disabled || submitting || !value.trim() || value.length > maxLength}
            >{submitting ? '등록 중…' : '댓글 등록'}</Button
        >
    </div>
</form>
