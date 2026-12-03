<script lang="ts">
    import type { HTMLTextareaAttributes } from 'svelte/elements';
    import { cn, type WithElementRef } from '$lib/utils';

    let {
        ref = $bindable(null),
        value = $bindable(''),
        class: className,
        ...rest
    }: WithElementRef<HTMLTextareaAttributes, HTMLTextAreaElement> = $props();
</script>

<textarea
    bind:this={ref}
    bind:value
    data-slot="textarea"
    class={cn(
        'border-input bg-background text-foreground placeholder:text-muted-foreground aria-invalid:border-destructive min-h-28 w-full min-w-0 resize-y rounded-md border px-3 py-2 text-sm leading-relaxed transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        className
    )}
    {...rest}
></textarea>
