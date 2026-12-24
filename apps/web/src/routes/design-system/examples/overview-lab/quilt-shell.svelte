<script lang="ts">
    import type { Snippet } from 'svelte';
    import { page } from '$app/state';
    import { prefersReducedMotion } from 'svelte/motion';
    import { playEntrance } from './lab-motion';
    import SelectionMarker from './selection-marker.svelte';
    import { Dialog } from 'bits-ui';
    import Menu from '@lucide/svelte/icons/menu';
    import X from '@lucide/svelte/icons/x';
    import PanelLeft from '@lucide/svelte/icons/panel-left';
    import wordmark from '$lib/assets/logo.svg';
    import emblem from '$lib/assets/emblem.svg';
    import { sections, viewHref, type LabView } from './lab-navigation';

    let {
        view,
        mode,
        remainingTodos,
        replay,
        actions,
        children
    }: {
        view: LabView;
        mode: 'dark' | 'light';
        remainingTodos: number;
        replay: number;
        actions: Snippet;
        children: Snippet;
    } = $props();
    const section = $derived(
        sections.find((group) => group.items.some((item) => item.key === view)) ?? sections[0]
    );
    const grouped = $derived(
        view === 'overview' ||
            view === 'customers' ||
            view === 'settlement' ||
            (section === sections[1] && page.url.searchParams.has('post'))
    );
    let open = $state(false);
    let collapsed = $state(false);
    let bar: HTMLDivElement;
    let shell: HTMLDivElement;
    let previousReplay: number | undefined;

    $effect(() => {
        void page.url.search;
        const initial = previousReplay !== replay;
        previousReplay = replay;
        if (!prefersReducedMotion.current) return playEntrance(bar, shell, initial);
    });
</script>

{#snippet menu(compact: boolean)}
    <nav class="local-menu" aria-label={section.label + ' 메뉴'}>
        <SelectionMarker value={view} />
        {#each section.items as item (item.key)}
            {@const count =
                item.key === 'tasks' ? remainingTodos : 'count' in item ? item.count : 0}
            <a
                href={viewHref(item.key)}
                aria-current={view === item.key ? 'page' : undefined}
                onclick={() => (open = false)}
                aria-label={compact ? item.label : undefined}
                title={compact ? item.label : undefined}
            >
                <item.icon size={18} strokeWidth={1.8} />
                <span class="label">{item.label}</span>
                {#if count}<span class="count" aria-hidden={compact}>{count}</span>{/if}
            </a>
        {/each}
    </nav>
{/snippet}

<header class:open>
    <div class="bar" bind:this={bar}>
        <div class="brand">
            <a
                href={viewHref('overview')}
                class="flex items-center gap-2 {mode === 'dark' ? 'brightness-0 invert' : ''}"
                aria-label="Quilt 개요로 이동"
            >
                <img src={emblem} alt="" class="emblem" />
                <img src={wordmark} alt="Quilt" class="h-4 md:h-5" />
            </a>
            <Dialog.Root bind:open>
                <Dialog.Trigger
                    class="grid size-9 place-items-center rounded-lg lg:hidden"
                    aria-label="메뉴 열기"><Menu size={20} /></Dialog.Trigger
                >
                <Dialog.Overlay class="fixed inset-0 z-50 bg-black/40" />
                <Dialog.Content
                    class="quilt-drawer {grouped
                        ? 'bg-canvas-grouped'
                        : 'bg-canvas-plain'} text-foreground p-(--lab-gutter) fixed inset-y-0 left-0 z-50 w-72 max-w-[90vw] overflow-auto shadow-xl"
                >
                    <div class="mb-4 flex items-center justify-between">
                        <Dialog.Title class="font-bold">{section.title}</Dialog.Title>
                        <Dialog.Close aria-label="메뉴 닫기" class="grid size-10 place-items-center"
                            ><X size={18} /></Dialog.Close
                        >
                    </div>
                    {@render menu(false)}
                </Dialog.Content>
            </Dialog.Root>
        </div>
        <nav class="sections" aria-label="주요 화면">
            <SelectionMarker value={section.label} underline />
            {#each sections as group (group.label)}
                <a
                    href={viewHref(group.items[0].key)}
                    aria-current={group === section ? 'true' : undefined}
                >
                    <group.icon size={18} strokeWidth={1.8} class="hidden sm:block" />{group.label}
                </a>
            {/each}
        </nav>
        <div class="actions">{@render actions()}</div>
    </div>
</header>
<div class="shell" class:collapsed bind:this={shell}>
    <aside>
        <div class="side-title">
            <span class="label">{section.title}</span>
            <button
                type="button"
                aria-label={collapsed ? '사이드바 펼치기' : '사이드바 접기'}
                aria-expanded={!collapsed}
                onclick={() => (collapsed = !collapsed)}><PanelLeft size={17} /></button
            >
        </div>
        {@render menu(collapsed)}
    </aside>
    <main id="lab-main" data-canvas={grouped ? 'grouped' : 'plain'}>
        <div class="content">{@render children()}</div>
    </main>
</div>

<style>
    :global(html:has([data-slot='overview-lab'].quilt)) {
        --lab-logo-row: 64px;
        --lab-emblem-size: 28px;
        --lab-gutter: calc((var(--lab-logo-row) - var(--lab-emblem-size)) / 2);
        --lab-bar-height: var(--lab-logo-row);
        scrollbar-gutter: stable;
        /* Lab의 모드가 전역 테마와 다를 때도 스크롤바 여백을 본문에 맞춘다. */
        color-scheme: light !important;
        background-color: var(--canvas-plain);
    }

    :global(html:has([data-slot='overview-lab'].quilt[data-mode='dark'])) {
        color-scheme: dark !important;
    }

    header {
        --corner: 28px;
        position: sticky;
        top: 0;
        z-index: 30;
        background: var(--chrome);
    }
    .bar {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        min-height: var(--lab-logo-row);
        padding-inline: var(--lab-gutter);
    }
    .emblem {
        width: var(--lab-emblem-size);
        height: var(--lab-emblem-size);
    }
    .brand,
    .sections,
    .sections a,
    .side-title,
    .local-menu a {
        display: flex;
        align-items: center;
    }
    .brand {
        gap: 8px;
    }
    .sections {
        gap: 32px;
    }
    .sections a {
        position: relative;
        gap: 8px;
        height: var(--lab-logo-row);
        font-size: 14px;
        font-weight: 600;
        color: var(--muted-foreground);
    }
    .sections a:hover,
    .sections a[aria-current] {
        color: var(--foreground);
    }
    .sections,
    .local-menu {
        position: relative;
        isolation: isolate;
    }
    .local-menu {
        border-radius: 11px;
    }
    .actions {
        justify-self: end;
    }
    .shell {
        --sidebar-width: 230px;
        display: flex;
        margin-inline-start: var(--lab-gutter);
        background: var(--canvas-plain);
    }
    aside {
        position: sticky;
        top: var(--lab-bar-height);
        flex: none;
        width: var(--sidebar-width);
        height: calc(100dvh - var(--lab-bar-height));
        overflow-x: hidden;
        overflow-y: auto;
        --side-inset: 24px;
        padding: var(--side-inset) var(--lab-gutter);
        --divider: light-dark(var(--panel-border-outer), var(--panel-border-inner));
        background: linear-gradient(var(--divider), var(--divider)) right center / 1px
            calc(100% - 2 * var(--side-inset)) no-repeat;
    }
    .side-title {
        position: relative;
        height: 32px;
        padding-left: 12px;
        margin-bottom: 10px;
        font-weight: 600;
        font-size: 13px;
        color: var(--muted-foreground);
    }
    .side-title button {
        position: absolute;
        right: 0;
        display: grid;
        place-items: center;
        width: 32px;
        height: 32px;
        border-radius: 8px;
    }
    .local-menu a {
        min-height: 44px;
        border-radius: 11px;
        gap: 12px;
        padding: 0 12px;
        font-size: 14px;
        font-weight: 550;
        margin-bottom: 4px;
    }
    .local-menu a:hover,
    .side-title button:hover {
        background: var(--lab-line);
    }
    .local-menu a[aria-current] {
        color: var(--lab-accent-text);
        font-weight: 700;
    }
    .count {
        margin-left: auto;
        font-size: 12px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
    }
    .collapsed {
        --sidebar-width: calc(44px + 2 * var(--lab-gutter));
    }
    .label,
    .count {
        white-space: nowrap;
    }
    .local-menu :global(svg) {
        flex-shrink: 0;
    }
    .collapsed .side-title button {
        right: 6px;
    }
    .collapsed aside .label,
    .collapsed aside .count {
        opacity: 0;
        visibility: hidden;
    }
    .collapsed aside a {
        padding-inline: 13px;
        gap: 0;
    }
    @media (prefers-reduced-motion: no-preference) {
        .brand :global(.quilt-drawer[data-state='open']) {
            animation: drawer-in 0.36s var(--lab-ease);
        }
        .brand :global(.quilt-drawer[data-state='closed']) {
            animation: drawer-in 0.18s ease-in reverse;
        }
        aside {
            transition: width 0.46s var(--lab-ease);
        }
        .collapsed aside {
            transition-duration: 0.36s;
            transition-timing-function: cubic-bezier(0.65, 0, 0.35, 1);
        }
        .label,
        .count {
            transition:
                opacity 0.26s 0.1s,
                translate 0.35s 0.08s var(--lab-ease),
                visibility 0s 0.08s;
        }
        .collapsed aside .label,
        .collapsed aside .count {
            translate: -6px;
            transition:
                opacity 0.12s,
                translate 0.16s,
                visibility 0s 0.14s;
        }
        .side-title button,
        .local-menu a,
        .sections a {
            transition:
                background-color 0.18s,
                color 0.18s,
                scale 0.16s;
        }
        .side-title button:active,
        .local-menu a:active,
        .sections a:active {
            scale: 0.96;
        }
        .local-menu a:hover :global(svg) {
            translate: 0 -1px;
        }
        .local-menu :global(svg) {
            transition: translate 0.22s var(--lab-ease);
        }
    }
    @keyframes drawer-in {
        from {
            translate: -100% 0;
        }
        to {
            translate: 0 0;
        }
    }
    header.open {
        z-index: 60;
    }
    main {
        min-width: 0;
        flex: 1;
        min-height: calc(100dvh - var(--lab-bar-height));
    }

    .shell:has(main[data-canvas='grouped']),
    :global(html:has([data-slot='overview-lab'].quilt [data-canvas='grouped'])) {
        background-color: var(--canvas-grouped);
    }

    /* 스크롤 중에도 왼쪽 위 곡선을 헤더에 고정한다. */
    header:not(.open)::after {
        content: '';
        position: absolute;
        top: 100%;
        inset-inline-start: var(--lab-gutter);
        height: var(--corner);
        width: var(--corner);
        border-top-left-radius: var(--corner);
        outline: var(--corner) solid var(--chrome);
        clip-path: inset(0);
        pointer-events: none;
    }

    .content {
        --content-inset: 28px;
        container-type: inline-size;
        padding-block: var(--content-inset) 100px;
        padding-inline: var(--content-inset) var(--lab-gutter);
    }

    @media (max-width: 1023px) {
        aside {
            display: none;
        }
        .sections {
            gap: 20px;
        }
        header {
            --corner: 24px;
        }
        .content {
            --content-inset: 24px;
            padding-block-end: 96px;
        }
    }
    @media (max-width: 767px) {
        .bar {
            grid-template-columns: 1fr auto;
            row-gap: 2px;
        }
        .brand,
        .actions {
            display: flex;
            align-items: center;
            height: var(--lab-logo-row);
        }
        .sections {
            grid-row: 2;
            grid-column: 1/-1;
            justify-content: space-around;
            gap: 8px;
        }
        .sections a {
            height: 42px;
        }
        :global(html:has([data-slot='overview-lab'].quilt)) {
            --lab-logo-row: 52px;
            --lab-emblem-size: 24px;
            --lab-bar-height: calc(var(--lab-logo-row) + 44px);
        }
        header {
            --corner: 20px;
        }
        .content {
            --content-inset: 20px;
            padding-block-end: 88px;
        }
    }
</style>
