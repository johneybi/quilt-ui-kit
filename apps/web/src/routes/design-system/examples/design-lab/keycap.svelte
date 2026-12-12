<script lang="ts">
    let { label, variant = 0 }: { label: string; variant?: number } = $props();
</script>

<kbd class:flat={variant === 1} class:inverse={variant === 2}>{label}</kbd>

<style>
    kbd {
        display: inline-grid;
        place-items: center;
        min-width: 26px;
        padding: 4px 7px;
        border-radius: 6px;
        font:
            600 12px/16px ui-monospace,
            monospace;
        border: 1px solid var(--line);
        background: var(--surface-solid);
        color: var(--foreground);
        box-shadow: 0 2px var(--line);
    }
    .flat {
        background: var(--chrome-soft);
        box-shadow: none;
    }
    .inverse {
        color: var(--background);
        background: var(--foreground);
        box-shadow: none;
    }
    :global(button:active) kbd {
        transform: translateY(2px);
        box-shadow: none;
    }
</style>
