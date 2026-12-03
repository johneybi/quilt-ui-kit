<script lang="ts">
    import type { HTMLInputAttributes } from 'svelte/elements';
    import { cn, type WithElementRef } from '$lib/utils';

    let {
        ref = $bindable(null),
        value = $bindable(''),
        class: className,
        type = 'text',
        ...rest
    }: WithElementRef<HTMLInputAttributes, HTMLInputElement> = $props();
</script>

<input
    bind:this={ref}
    bind:value
    {type}
    data-slot="input"
    class={cn(
        'border-input bg-background text-foreground placeholder:text-muted-foreground aria-invalid:border-destructive min-h-(--field-height) w-full min-w-0 rounded-md border px-3 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        className
    )}
    {...rest}
/>
