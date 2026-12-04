<script lang="ts">
    import type { Snippet } from 'svelte';
    import { Dialog } from 'bits-ui';
    import Menu from '@lucide/svelte/icons/menu';
    import X from '@lucide/svelte/icons/x';
    import wordmark from '$lib/assets/logo.svg';
    import emblem from '$lib/assets/emblem.svg';

    let {
        links,
        current,
        actions,
        children
    }: {
        links: { label: string; href: string }[];
        current: string;
        actions: Snippet;
        children: Snippet;
    } = $props();
    let open = $state(false);
</script>

{#snippet navigation()}
    {#each links as link (link.href)}
        <a
            href={link.href}
            aria-current={link.href === current ? 'page' : undefined}
            onclick={() => (open = false)}
            class="text-muted-foreground hover:text-foreground aria-[current=page]:text-info flex min-h-12 items-center border-b-2 border-transparent px-2 font-semibold transition-colors md:pt-1 md:aria-[current=page]:border-current"
        >
            {link.label}
        </a>
    {/each}
{/snippet}

<div
    data-slot="example-shell"
    class="dark:bg-background text-foreground min-h-dvh bg-neutral-100 tracking-tight"
>
    <a
        href="#dashboard"
        class="bg-background sr-only focus:not-sr-only focus:absolute focus:z-20 focus:p-4"
        >본문으로 이동</a
    >
    <header class="bg-background border-border/70 border-b">
        <div
            class="mx-auto flex h-16 max-w-[1320px] items-center gap-2 px-4 md:gap-10 md:px-8 lg:gap-14"
        >
            <Dialog.Root bind:open>
                <Dialog.Trigger
                    aria-label="메뉴 열기"
                    class="-ml-3 grid size-11 place-items-center md:hidden"><Menu /></Dialog.Trigger
                >
                <Dialog.Overlay class="fixed inset-0 z-40 bg-neutral-950/30" />
                <Dialog.Content
                    class="bg-background motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:slide-in-from-left fixed inset-y-0 left-0 z-50 w-72 max-w-[90vw] overflow-y-auto p-5 shadow-xl"
                >
                    <div class="flex items-center justify-between">
                        <Dialog.Title class="text-xl">메뉴</Dialog.Title>
                        <Dialog.Close aria-label="메뉴 닫기" class="grid size-11 place-items-center"
                            ><X /></Dialog.Close
                        >
                    </div>
                    <nav class="mt-6 grid" aria-label="모바일 탐색">{@render navigation()}</nav>
                </Dialog.Content>
            </Dialog.Root>
            <a
                class="flex items-center gap-2 dark:brightness-0 dark:invert"
                href={links[0].href}
                aria-label="Quilt 개요"
            >
                <img src={emblem} alt="" class="size-6 md:size-7" />
                <img src={wordmark} alt="Quilt" class="h-4 w-auto md:h-5" />
            </a>
            <nav
                class="hidden self-stretch md:flex md:gap-4 md:text-[15px] lg:gap-7"
                aria-label="주요 탐색"
            >
                {@render navigation()}
            </nav>
            <div class="ml-auto flex items-center gap-2 md:gap-3">{@render actions()}</div>
        </div>
    </header>
    <main id="dashboard" class="mx-auto max-w-[1320px] px-4 py-6 md:px-8 md:py-9">
        {@render children()}
    </main>
</div>

<style>
    [data-slot='example-shell'] {
        --info: light-dark(#2764bc, #90c2ff);
        --series: light-dark(#4785db, #76aff7);
        --success: light-dark(#167858, #78d9b2);
    }
</style>
