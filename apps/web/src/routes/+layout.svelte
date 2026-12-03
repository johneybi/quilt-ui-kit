<script lang="ts">
    import '../app.css';
    import favicon from '$lib/assets/favicon.png';
    import { onMount } from 'svelte';
    import Header from '$lib/components/layout/header.svelte';
    import Sidebar from '$lib/components/layout/sidebar.svelte';
    import Panel from '$lib/components/layout/panel.svelte';
    import Footer from '$lib/components/layout/footer.svelte';
    import LeftBanner from '$lib/components/layout/left-banner.svelte';
    import RightBanner from '$lib/components/layout/right-banner.svelte';
    import PodcastPlayer from '$lib/components/ui/podcast-player/podcast-player.svelte';
    import { authActions } from '$lib/stores/auth.svelte';
    import { page } from '$app/state';
    import { initTheme } from '$lib/stores/theme.svelte';
    import DesignNavigation from '$lib/components/design-system/navigation.svelte';
    import Blocks from '@lucide/svelte/icons/blocks';
    import Palette from '@lucide/svelte/icons/palette';
    import Layers from '@lucide/svelte/icons/layers';

    const { children } = $props(); // Svelte 5
    let isDesignSystem = $derived(page.url.pathname.startsWith('/design-system'));
    let snbPosition = $state<'left' | 'right'>('left'); // 기본값

    let isBannerUp = $state(false);
    let lastScrollY = $state(0);
    let authInitialized = false;

    $effect(() => {
        if (!isDesignSystem && !authInitialized) {
            authInitialized = true;
            authActions.initAuth();
        }
    });

    function handleScroll() {
        const currentScrollY = window.scrollY;

        if (currentScrollY > lastScrollY && currentScrollY > 80) {
            isBannerUp = true; // 아래로 스크롤 시 배너 올림
        } else if (currentScrollY < lastScrollY) {
            isBannerUp = false; // 위로 스크롤 시 배너 내림
        }

        lastScrollY = currentScrollY;
    }

    onMount(() => {
        const cleanupTheme = initTheme();
        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            cleanupTheme?.();
            window.removeEventListener('scroll', handleScroll);
        };
    });
</script>

<svelte:head>
    <title>{isDesignSystem ? '디자인시스템 | Quilt' : '다모앙'}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href={favicon} />
    <!-- Damoang Ads Script -->
    {#if !isDesignSystem}<script async src="https://ads.damoang.net/ad.js"></script>{/if}
</svelte:head>

{#if isDesignSystem}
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
                        href="/design-system#foundations"
                        class="text-secondary-foreground hover:text-foreground flex items-center gap-2 text-sm"
                        ><Palette class="size-5" />스타일</a
                    >
                    <a
                        href="/design-system#components"
                        class="text-secondary-foreground hover:text-foreground flex items-center gap-2 text-sm"
                        ><Blocks class="size-5" />컴포넌트</a
                    >
                    <a
                        href="/design-system#boards"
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
        <!-- 배경 박스 -->
        {#if snbPosition === 'left'}
            <div class="snb-backdrop-left"></div>
        {:else if snbPosition === 'right'}
            <div class="snb-backdrop-right"></div>
        {/if}

        <div class="container relative z-10 flex w-full flex-1 flex-col">
            <Header />

            <div class="mx-auto flex w-full flex-1">
                {#if snbPosition === 'right'}
                    <aside
                        class="bg-subtle border-border my-5 hidden w-[320px] flex-shrink-0 rounded-md border lg:block"
                    >
                        <!-- 여기에 오른쪽 사이드바 내용 추가 -->
                        <Panel />
                    </aside>
                {/if}
                {#if snbPosition === 'left'}
                    <aside
                        class="bg-background sticky top-12 hidden h-[calc(100vh-3rem)] self-start md:top-16 md:h-[calc(100vh-4rem)] 2xl:block 2xl:!w-[230px]"
                    >
                        <Sidebar />
                    </aside>
                {/if}

                <main
                    class="box-content min-w-0 flex-1 overflow-y-auto pt-1 md:py-5 lg:pe-6 2xl:!px-9"
                >
                    {@render children()}
                </main>
                {#if snbPosition === 'right'}
                    <aside class="bg-background hidden 2xl:block 2xl:!w-[230px]">
                        <Sidebar />
                    </aside>
                {/if}

                {#if snbPosition === 'left'}
                    <aside
                        class="bg-subtle border-border my-5 hidden w-[320px] flex-shrink-0 rounded-md border lg:block"
                    >
                        <!-- 여기에 오른쪽 사이드바 내용 추가 -->
                        <Panel />
                    </aside>
                {/if}
            </div>
        </div>
        <!-- 왼쪽 윙 배너 - 컨테이너 바로 왼쪽 (160px 배너 + 10px 간격) -->
        <aside
            class="fixed hidden transition-all duration-300 min-[1600px]:block"
            class:top-21={!isBannerUp}
            class:top-6={isBannerUp}
            style="right: calc(50% + 760px);"
        >
            <LeftBanner />
        </aside>
        <!-- 오른쪽 윙 배너 - 컨테이너 바로 오른쪽 (10px 간격) -->
        <aside
            class="fixed hidden transition-all duration-300 min-[1600px]:block"
            class:top-21={!isBannerUp}
            class:top-6={isBannerUp}
            style="left: calc(50% + 760px);"
        >
            <RightBanner />
        </aside>

        <!-- 푸터 -->
        <Footer />

        <!-- 팟캐스트 플레이어 (항상 마운트, 위치만 변경) -->
        <PodcastPlayer />
    </div>
{/if}
