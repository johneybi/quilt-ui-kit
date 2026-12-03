<script lang="ts">
    import type { Snippet } from 'svelte';
    import { Card, CardHeader, CardContent } from '$lib/components/ui/card';
    let {
        id,
        title,
        name,
        description,
        usage,
        children
    }: {
        id?: string;
        title: string;
        name: string;
        description: string;
        usage: string;
        children: Snippet;
    } = $props();
</script>

<Card
    {id}
    class="border-border/60 min-w-0 scroll-mt-24 gap-4 border bg-transparent pb-0 pt-5 shadow-none"
>
    <CardHeader class="gap-1 px-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-base font-semibold">{title}</h3>
            <code class="text-secondary-foreground text-xs">{name}</code>
        </div>
        <p class="text-secondary-foreground text-xs leading-relaxed">{description}</p>
    </CardHeader>
    <CardContent class="px-5 pb-5">{@render children()}</CardContent>
    <details class="border-border/50 mt-auto border-t">
        <summary
            class="text-secondary-foreground hover:text-foreground cursor-pointer px-5 py-3 text-xs font-medium"
            >사용법 보기</summary
        >
        <pre
            class="bg-subtle mx-5 mb-5 overflow-x-auto rounded-md p-3 text-xs leading-relaxed"><code
                >{usage}</code
            ></pre>
    </details>
</Card>
