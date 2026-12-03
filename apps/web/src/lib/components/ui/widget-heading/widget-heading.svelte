<script lang="ts">
    import type Flame from '@lucide/svelte/icons/flame';
    let {
        title,
        icon: Icon,
        tone = 'orange',
        level = 3
    }: {
        title: string;
        icon: typeof Flame;
        tone?: 'orange' | 'blue' | 'green' | 'purple' | 'dusty';
        level?: 1 | 2 | 3;
    } = $props();
    const tones = {
        orange: 'bg-orange-100 text-orange-500 dark:bg-orange-900/30',
        blue: 'bg-blue-100 text-blue-500 dark:bg-blue-900/30',
        green: 'bg-green-100 text-green-500 dark:bg-green-900/30',
        purple: 'bg-purple-100 text-purple-500 dark:bg-purple-900/30',
        dusty: 'bg-subtle text-dusty-600 dark:text-dusty-300'
    };
</script>

<div data-slot="widget-heading" class="flex shrink-0 items-center gap-2">
    <div class="flex h-7 w-7 items-center justify-center rounded-lg {tones[tone]}">
        <Icon class="h-4 w-4" aria-hidden="true" />
    </div>
    {#if level === 1}
        <h1 class="text-foreground text-base font-semibold">{title}</h1>
    {:else if level === 2}
        <h2 class="text-foreground text-base font-semibold">{title}</h2>
    {:else}
        <h3 class="text-foreground text-base font-semibold">{title}</h3>
    {/if}
</div>
