<script lang="ts">
    import type { Snippet } from 'svelte';
    import Info from '@lucide/svelte/icons/info';
    import CircleCheck from '@lucide/svelte/icons/circle-check';
    import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
    import { cn } from '$lib/utils';
    let {
        title,
        variant = 'info',
        children,
        class: className
    }: {
        title: string;
        variant?: 'info' | 'success' | 'warning' | 'destructive';
        children?: Snippet;
        class?: string;
    } = $props();
    const variants = {
        info: 'bg-info-subtle text-info',
        success: 'bg-success-subtle text-success',
        warning: 'bg-warning-subtle text-warning',
        destructive: 'bg-destructive/10 text-destructive'
    };
</script>

<div
    role={variant === 'destructive' ? 'alert' : 'status'}
    data-slot="alert"
    class={cn(
        'border-current/10 flex items-start gap-3 rounded-lg border p-4 text-sm',
        variants[variant],
        className
    )}
>
    {#if variant === 'success'}<CircleCheck class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
    {:else if variant === 'warning' || variant === 'destructive'}<TriangleAlert
            class="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
        />
    {:else}<Info class="mt-0.5 size-4 shrink-0" aria-hidden="true" />{/if}
    <div class="min-w-0">
        <p class="font-semibold">{title}</p>
        {#if children}<div class="mt-1 leading-relaxed">{@render children()}</div>{/if}
    </div>
</div>
