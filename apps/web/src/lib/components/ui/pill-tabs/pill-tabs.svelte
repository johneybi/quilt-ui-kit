<script lang="ts" generics="T extends string">
    let {
        items,
        value = $bindable(),
        label,
        onchange
    }: {
        items: { id: T; label: string; hidden?: boolean; disabled?: boolean }[];
        value: T;
        label: string;
        onchange?: (value: T) => void;
    } = $props();
</script>

<div data-slot="pill-tabs" role="group" aria-label={label} class="flex flex-wrap gap-1">
    {#each items as item (item.id)}
        {#if !item.hidden}
            <button
                type="button"
                disabled={item.disabled}
                aria-pressed={value === item.id}
                class="rounded-md px-2.5 py-1 text-sm font-medium transition-all duration-200 ease-out disabled:opacity-50 {value ===
                item.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'}"
                onclick={() => {
                    value = item.id;
                    onchange?.(item.id);
                }}>{item.label}</button
            >
        {/if}
    {/each}
</div>
