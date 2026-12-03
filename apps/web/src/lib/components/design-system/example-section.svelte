<script lang="ts">
    import type { Snippet } from 'svelte';
    let {
        id,
        number,
        title,
        description,
        children
    }: { id: string; number: string; title: string; description: string; children: Snippet } =
        $props();
</script>

<section {id} data-section={number} class="scroll-mt-24 space-y-4">
    <div class="space-y-2">
        <h2 class="text-quilt-section font-semibold">{title}</h2>
        <p class="text-secondary-foreground text-sm leading-relaxed">{description}</p>
    </div>
    {@render children()}
</section>
