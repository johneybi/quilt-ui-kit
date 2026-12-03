<script lang="ts">
    import { cn } from '$lib/utils';
    let {
        name,
        src,
        size = 'md',
        class: className
    }: { name: string; src?: string; size?: 'sm' | 'md' | 'lg'; class?: string } = $props();
    let failedSrc = $state<string | undefined>();
</script>

<span
    aria-hidden="true"
    data-slot="avatar"
    class={cn(
        'bg-primary text-primary-foreground inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium',
        {
            'size-7 text-xs': size === 'sm',
            'size-10 text-base': size === 'md',
            'size-12 text-lg': size === 'lg'
        },
        className
    )}
>
    {#if src && src !== failedSrc}
        <img {src} alt="" class="size-full object-cover" onerror={() => (failedSrc = src)} />
    {:else}
        {Array.from(name.trim())[0] || '?'}
    {/if}
</span>
