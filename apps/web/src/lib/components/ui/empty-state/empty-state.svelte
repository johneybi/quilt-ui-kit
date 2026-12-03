<script lang="ts">
    import type { Snippet } from 'svelte';
    import MessageSquare from '@lucide/svelte/icons/message-square';
    import { cn } from '$lib/utils';
    let {
        title = '아직 이야기가 없어요',
        description = '첫 번째 이야기를 들려주세요.',
        children,
        class: className
    }: { title?: string; description?: string; children?: Snippet; class?: string } = $props();
</script>

<div
    data-slot="empty-state"
    class={cn('flex flex-col items-center px-5 py-12 text-center', className)}
>
    <span
        class="bg-brand-subtle text-brand mb-4 flex size-12 items-center justify-center rounded-xl"
    >
        <MessageSquare class="size-5" aria-hidden="true" />
    </span>
    <p class="text-foreground font-semibold">{title}</p>
    <p class="text-muted-foreground mt-2 max-w-sm text-sm leading-relaxed">{description}</p>
    {#if children}<div class="mt-5">{@render children()}</div>{/if}
</div>
