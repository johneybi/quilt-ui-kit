<script lang="ts">
    import { resolve } from '$app/paths';
    import '../app.css';
    import favicon from '$lib/assets/logo.svg';
    import { onMount } from 'svelte';
    import Header from '$lib/components/layout/header.svelte';
    import Sidebar from '$lib/components/layout/sidebar.svelte';
    import { page } from '$app/state';
    import { initTheme } from '$lib/stores/theme.svelte';
    import DesignNavigation from '$lib/components/design-system/navigation.svelte';
    import Blocks from '@lucide/svelte/icons/blocks';
    import Palette from '@lucide/svelte/icons/palette';
    import Layers from '@lucide/svelte/icons/layers';

    const { children } = $props(); // Svelte 5
    const segments = $derived(page.route.id?.split('/') ?? []);
    const isDesignSystem = $derived(segments[1] === 'design-system');
    const isExample = $derived(isDesignSystem && segments[2] === 'examples');
    onMount(initTheme);
</script>

<svelte:head>
    <title>{isDesignSystem ? '디자인시스템 | Quilt' : 'Quilt'}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href={favicon} />
</svelte:head>

{#if isExample}
    {@render children()}
{:else if isDesignSystem}
    <div
        data-slot="design-system-shell"
        class="bg-chrome relative flex min-h-screen flex-col items-center"
    >
        <div class="design-system-backdrop"></div>
        <div class="container relative z-10 flex w-full flex-1 flex-col">
            <Header
                persistent
                surface="chrome"
                communityControls={false}
                menuLabel="목차 열기"
                drawerTitle="디자인시스템 목차"
            >
                {#snippet navigation()}
                    <a
                        href={resolve('/design-system') + '#foundations'}
                        class="text-secondary-foreground hover:text-foreground flex items-center gap-2 text-sm"
                        ><Palette class="size-5" />스타일</a
                    >
                    <a
                        href={resolve('/design-system') + '#components'}
                        class="text-secondary-foreground hover:text-foreground flex items-center gap-2 text-sm"
                        ><Blocks class="size-5" />컴포넌트</a
                    >
                    <a
                        href={resolve('/design-system') + '#boards'}
                        class="text-secondary-foreground hover:text-foreground flex items-center gap-2 text-sm"
                        ><Layers class="size-5" />커뮤니티 패턴</a
                    >
                {/snippet}
                {#snippet drawerContent(close)}
                    <DesignNavigation onselect={close} label="모바일 디자인시스템 목차" />
                {/snippet}
            </Header>
            <div class="flex w-full flex-1">
                <aside
                    data-slot="design-system-sidebar"
                    class="navigation-surface sticky top-16 hidden h-[calc(100dvh-4rem)] w-[230px] shrink-0 self-start overflow-y-auto lg:block"
                >
                    <DesignNavigation />
                </aside>
                <main
                    id="design-system-content"
                    class="min-w-0 flex-1 px-4 py-6 md:px-6 md:py-8 lg:px-9"
                >
                    {@render children()}
                </main>
            </div>
        </div>
    </div>
{:else}
    <div class="relative flex min-h-screen flex-col items-center">
        <div class="snb-backdrop-left"></div>
        <div class="container relative z-10 flex w-full flex-1 flex-col">
            <Header />
            <div class="mx-auto flex w-full flex-1">
                <aside
                    class="bg-background sticky top-16 hidden h-[calc(100vh-4rem)] w-[230px] shrink-0 self-start 2xl:block"
                >
                    <Sidebar />
                </aside>
                <main class="min-w-0 flex-1 px-4 py-5 md:px-6 2xl:px-9">
                    {@render children()}
                </main>
            </div>
        </div>
    </div>
{/if}
