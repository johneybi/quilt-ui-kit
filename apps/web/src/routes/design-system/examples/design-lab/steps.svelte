<script lang="ts">
    import Check from '@lucide/svelte/icons/check';
    let {
        labels,
        variant,
        index = $bindable(1)
    }: { labels: string[]; variant: number; index?: number } = $props();
</script>

<div class="steps" class:connected={variant === 1}>
    {#each labels as label, i (label)}
        <button
            class:done={i < index}
            aria-current={index === i ? 'step' : undefined}
            onclick={() => (index = i)}
        >
            {#if variant !== 2}<span
                    >{#if i < index}<Check size={14} />{:else}{i + 1}{/if}</span
                >{/if}{label}</button
        >
    {/each}
</div>

<style>
    .steps {
        display: flex;
        position: relative;
        gap: 6px;
    }
    .steps button {
        flex: 1;
        position: relative;
        flex-direction: column;
        font-size: 12px;
        padding: 6px 0;
        color: var(--muted-foreground);
    }
    .steps button[aria-current] {
        background: var(--wash);
        color: var(--ink-blue);
    }
    .steps span {
        display: grid;
        place-items: center;
        height: 24px;
        width: 24px;
        border-radius: 50%;
        background: var(--surface-solid);
        box-shadow: 0 0 0 1px var(--line);
    }
    .connected:before {
        content: '';
        position: absolute;
        left: 16%;
        right: 16%;
        top: 18px;
        height: 1px;
        background: var(--line);
    }
    .done span,
    .steps [aria-current] span {
        background: var(--ink-blue);
        color: var(--background);
    }
</style>
