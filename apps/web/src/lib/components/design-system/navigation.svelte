<script lang="ts">
    import { resolve } from '$app/paths';
    import { page } from '$app/state';
    import { designNavigation } from './navigation';
    let { onselect, label = '디자인시스템 목차' }: { onselect?: () => void; label?: string } =
        $props();
    let active = $derived(page.url.hash.slice(1) || 'overview');
</script>

<nav aria-label={label} class="space-y-5 px-3 py-5">
    {#each designNavigation as group (group.title)}
        <div class="space-y-1">
            <p class="text-secondary-foreground mb-2 px-3 text-xs font-semibold">{group.title}</p>
            {#each group.items as item (item.id)}
                <a
                    href={resolve('/design-system') + '#' + item.id}
                    aria-current={active === item.id ? 'location' : undefined}
                    class="flex min-h-9 items-center rounded-md px-3 text-sm transition-colors {active ===
                    item.id
                        ? 'bg-accent text-accent-foreground font-semibold'
                        : 'text-secondary-foreground hover:bg-muted'}"
                    onclick={() => onselect?.()}>{item.label}</a
                >
            {/each}
        </div>
    {/each}
</nav>
