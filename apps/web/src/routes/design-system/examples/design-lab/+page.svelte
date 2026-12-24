<script lang="ts">
    import { resolve } from '$app/paths';
    import { page } from '$app/state';
    import { theme } from '$lib/stores/theme.svelte';
    import logo from '$lib/assets/logo.svg';
    import emblem from '$lib/assets/emblem.svg';
    import Search from '@lucide/svelte/icons/search';
    import Sun from '@lucide/svelte/icons/sun';
    import Moon from '@lucide/svelte/icons/moon';
    import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
    import ChevronRight from '@lucide/svelte/icons/chevron-right';
    import PanelLeft from '@lucide/svelte/icons/panel-left';
    import BookOpen from '@lucide/svelte/icons/book-open';
    import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
    import Library from '@lucide/svelte/icons/library';
    import { levels, meanings } from './atomic';
    import Composition from './composition.svelte';
    import Comparison from './comparison.svelte';
    import {
        featured,
        inventory,
        names,
        sources,
        groups,
        groupReferences,
        overviewLab
    } from './inventory';

    import { goto } from '$app/navigation';
    import { foundations, primitives } from './motion-primitives';
    import TokenLab from './token-lab.svelte';
    import PatternInventory from './pattern-inventory.svelte';
    import { initialTokens, scenes, type Scene } from './motion-tokens';
    let tokens = $state(initialTokens());
    let scene = $state<Scene>(scenes[0]);
    let speed = $state(1);
    let patternQuery = $state('');
    let category = $state('');
    const motion = $derived(page.url.searchParams.get('view') === 'motion');
    const tool = $derived(motion ? page.url.searchParams.get('lab') : null);
    const pattern = $derived(page.url.searchParams.get('pattern'));
    let compare = $state(false);
    let motionSearch = $state('');
    const exploring = $derived(tool === 'tokens' || tool === 'primitives');
    const foundation = $derived(
        tool === 'tokens'
            ? foundations.find((f) => f.id === page.url.searchParams.get('foundation'))
            : undefined
    );
    const primitive = $derived(
        tool === 'primitives'
            ? (primitives.find((p) => p.id === page.url.searchParams.get('primitive')) ??
                  primitives[0])
            : undefined
    );
    const motionItems = $derived(tool === 'tokens' ? foundations : primitives);
    const current = $derived(foundation ?? primitive);
    const motionGroups = $derived.by(() => {
        const filtered = motionItems.filter((item) =>
            [
                item.group,
                item.name,
                item.label,
                ...('presets' in item ? item.presets.map(([n]) => n) : item.fields)
            ]
                .join(' ')
                .toLowerCase()
                .includes(motionSearch.trim().toLowerCase())
        );
        return [...new Set(filtered.map((item) => item.group))].map((name) => ({
            name,
            items: filtered.filter((item) => item.group === name)
        }));
    });
    function motionHref(id: string) {
        const tab = tool === 'tokens' ? 'tokens' : 'primitives';
        return (
            '?view=motion&lab=' +
            tab +
            (id ? '&' + (tab === 'tokens' ? 'foundation' : 'primitive') + '=' + id : '') +
            (pattern ? '&pattern=' + encodeURIComponent(pattern) : '')
        );
    }
    const toolTitle = $derived(
        tool === 'tokens'
            ? 'Motion Foundations'
            : tool === 'primitives'
              ? 'Motion Primitives'
              : tool === 'patterns'
                ? '모션 패턴 인벤토리'
                : ''
    );
    const active = $derived(
        inventory.find((item) => item.name === page.url.searchParams.get('item')) ??
            inventory.find((item) => item.name === (motion ? '초기 진입 순서' : names[0]))!
    );
    const quickLinks = Object.keys(featured) as (keyof typeof featured)[];
    const supported = new Set<string>(names);
    let previewOnly = $state(false);
    const experiment = $derived(names.find((name) => name === active.name));
    const related = $derived(
        inventory.filter((item) => item.group === active.group && item.name !== active.name)
    );
    const references = $derived(groupReferences(active.refs));
    const originals = $derived(references.filter((ref) => ref.title === sources.Q && ref.link));
    let originalOpen = $state(false);
    let dark = $state<boolean>();
    const darkMode = $derived(dark ?? theme.dark);
    let query = $state('');
    let source = $state('');
    let menuOpen = $state(false);
    const level = $derived(page.url.searchParams.get('level'));
    const motionGroup = '모션과 조작 상태';
    const atomic = $derived(page.url.searchParams.get('view') === 'atomic');
    const filtering = $derived(Boolean(query.trim() || source || previewOnly));
    const results = $derived.by(() => {
        const words = query.trim().toLowerCase().split(/\s+/);
        return inventory.filter((item) => {
            if (motion && item.group !== motionGroup) return false;
            if (previewOnly && !supported.has(item.name)) return false;
            if (source && !item.refs.some((ref) => ref.startsWith(source + '.'))) return false;
            const text = [
                item.name,
                item.description,
                item.group,
                ...item.roles,
                ...item.refs,
                ...item.refs.map((ref) => sources[ref[0]])
            ]
                .join(' ')
                .toLowerCase();
            return words.every((word) => text.includes(word));
        });
    });
    const sections = $derived(
        (atomic ? levels : groups)
            .map((group) => ({
                group,
                items: results.filter((item) =>
                    atomic ? item.roles.some((role) => role === group) : item.group === group
                )
            }))
            .filter((section) => section.items.length)
    );
    const url = (name: string, showAtomic = atomic) => {
        const keepMotion =
            motion && inventory.some((item) => item.name === name && item.group === motionGroup);
        return (
            '?item=' +
            encodeURIComponent(name) +
            (showAtomic ? '&view=atomic' : keepMotion ? '&view=motion' : '')
        );
    };
</script>

<svelte:head><title>{toolTitle || active.name} · Design Lab · QUILT</title></svelte:head>

<div class="lab" data-slot="design-lab" data-mode={darkMode ? 'dark' : 'light'}>
    <header>
        <button
            class="menu"
            aria-label="UI 목록"
            aria-expanded={menuOpen}
            onclick={() => (menuOpen = !menuOpen)}><PanelLeft size={18} /></button
        >
        <a class="brand" href={resolve('/design-system/examples/design-lab')}>
            <img src={emblem} alt="" width="25" height="25" />
            <img src={logo} alt="QUILT" class="h-[17px]" />
            <span>Design Lab</span>
        </a>
        <nav aria-label="관련 화면">
            <a href={resolve('/design-system')} aria-label="디자인 시스템" title="디자인 시스템"
                ><BookOpen size={16} /><span>디자인 시스템</span></a
            >
            <a
                href={overviewLab + 'overview'}
                target="_blank"
                rel="noreferrer"
                aria-label="Overview Lab"
                title="Overview Lab"><LayoutDashboard size={16} /><span>Overview Lab</span></a
            >
            <button
                aria-label={darkMode ? '라이트 모드로 전환' : '다크 모드로 전환'}
                onclick={() => (dark = !darkMode)}
            >
                {#if darkMode}<Sun size={18} />{:else}<Moon size={18} />{/if}
            </button>
        </nav>
    </header>

    <div class="body">
        <aside class:open={menuOpen} aria-label="UI 인벤토리">
            <div class="filters">
                <nav class="view-switch" aria-label="탐색 기준">
                    <a
                        href={'?item=' + encodeURIComponent(active.name)}
                        aria-current={!atomic && !motion ? 'page' : undefined}
                        data-sveltekit-noscroll>UI 분류</a
                    >
                    <a
                        href={url(active.name, true)}
                        aria-current={atomic ? 'page' : undefined}
                        data-sveltekit-noscroll>Atomic</a
                    >
                    <a
                        href={'?view=motion&item=' +
                            encodeURIComponent(
                                active.group === motionGroup ? active.name : '초기 진입 순서'
                            )}
                        onclick={() => (menuOpen = false)}
                        aria-current={motion ? 'page' : undefined}
                        data-sveltekit-noscroll>모션</a
                    >
                </nav>
                {#if exploring}
                    <label class="search"
                        ><Search size={16} /><input
                            type="search"
                            aria-label="모션 검색"
                            placeholder={tool === 'tokens'
                                ? '토큰, 곡선 검색'
                                : '움직임, 속성 검색'}
                            bind:value={motionSearch}
                        /></label
                    >
                {:else}
                    <label class="search"
                        ><Search size={16} />
                        <input
                            type="search"
                            bind:value={query}
                            aria-label="UI 검색"
                            placeholder="UI, 동작, 출처 검색"
                        />
                    </label>
                    <select bind:value={source} aria-label="출처 필터">
                        <option value="">모든 출처</option>
                        {#each Object.entries(sources) as [key, title] (key)}<option value={key}
                                >{title}</option
                            >{/each}
                    </select>
                    <label class="preview-filter"
                        ><input type="checkbox" bind:checked={previewOnly} />미리보기만 보기
                        <span
                            >{motion
                                ? inventory.filter(
                                      (item) =>
                                          item.group === motionGroup && supported.has(item.name)
                                  ).length
                                : names.length}</span
                        ></label
                    >
                {/if}
            </div>
            {#if exploring}
                <h2>{toolTitle}<span>{motionItems.length}</span></h2>
                {#if tool === 'tokens'}<a
                        class="entry"
                        href={motionHref('')}
                        onclick={() => (menuOpen = false)}
                        aria-current={!foundation ? 'page' : undefined}>UI 장면 실험</a
                    >{/if}
                {#each motionGroups as group (group.name)}
                    <details open>
                        <summary
                            >{group.name}<span class="count">{group.items.length}</span></summary
                        >
                        {#each group.items as item (item.id)}<a
                                class="entry"
                                href={motionHref(item.id)}
                                aria-current={current === item ? 'page' : undefined}
                                onclick={() => (menuOpen = false)}
                                title={item.label}>{item.name}</a
                            >{/each}
                    </details>
                {:else}<button class="hint" onclick={() => (motionSearch = '')}
                        >결과 없음 · 검색 지우기</button
                    >{/each}
            {:else}
                {#if !filtering && !atomic && !motion}
                    <h2>주요 실험 <span>{quickLinks.length}</span></h2>
                    {#each quickLinks as name (name)}
                        {@const Icon = featured[name].icon}
                        <a
                            class="entry"
                            href={url(name)}
                            aria-current={active.name === name ? 'page' : undefined}
                            onclick={() => (menuOpen = false)}
                        >
                            <Icon size={16} />{name}
                        </a>
                    {/each}
                {/if}
                <h2 aria-live="polite">
                    {filtering
                        ? '검색 결과'
                        : motion
                          ? '모션 실험'
                          : atomic
                            ? 'Atomic 탐색'
                            : 'UI 인벤토리'}
                    <span>{results.length}</span>
                </h2>
                {#if atomic}<p class="hint">같은 UI가 여러 역할에 표시될 수 있어요.</p>{/if}
                <span class="sr-only" id="preview-available">미리보기 가능</span>
                {#each sections as section (section.group)}
                    <details
                        open={motion ||
                            filtering ||
                            (atomic
                                ? level === section.group
                                : !experiment && section.group === active.group)}
                    >
                        <summary
                            >{section.group}{#if atomic}<span class="count"
                                    >{section.items.length}</span
                                >{/if}<ChevronRight size={14} /></summary
                        >
                        {#if atomic}<p class="hint">
                                {meanings[section.group as keyof typeof meanings]}
                            </p>{/if}
                        {#each section.items as item (item.name)}
                            <a
                                class="entry"
                                aria-label={item.name}
                                aria-describedby={supported.has(item.name)
                                    ? 'preview-available'
                                    : undefined}
                                href={url(item.name) +
                                    (atomic ? '&level=' + encodeURIComponent(section.group) : '')}
                                aria-current={!toolTitle && active.name === item.name
                                    ? 'page'
                                    : undefined}
                                onclick={() => (menuOpen = false)}
                            >
                                {item.name}
                                {#if supported.has(item.name)}<span
                                        class="live"
                                        aria-label="미리보기">미리보기</span
                                    >{/if}
                            </a>
                        {/each}
                    </details>
                {:else}
                    <p>검색 결과가 없어요.</p>
                    <button
                        class="clear"
                        onclick={() => {
                            query = '';
                            source = '';
                            previewOnly = false;
                        }}>조건 지우기</button
                    >
                {/each}
            {/if}
        </aside>
        <main class:hiddenOnMobile={menuOpen}>
            {#if motion}
                <nav class="motion-tools" aria-label="모션 도구">
                    <a
                        href={'?view=motion&lab=tokens' +
                            (pattern ? '&pattern=' + encodeURIComponent(pattern) : '')}
                        onclick={() => (motionSearch = '')}
                        aria-current={tool === 'tokens' ? 'page' : undefined}>Foundations</a
                    >
                    <a
                        href={'?view=motion&lab=primitives' +
                            (pattern ? '&pattern=' + encodeURIComponent(pattern) : '')}
                        onclick={() => (motionSearch = '')}
                        aria-current={tool === 'primitives' ? 'page' : undefined}>Primitives</a
                    >
                    <a
                        href="?view=motion&lab=patterns"
                        aria-current={tool === 'patterns' ? 'page' : undefined}>패턴 인벤토리</a
                    >
                    <a href={url(active.name)} aria-current={!toolTitle ? 'page' : undefined}
                        >모션 시안</a
                    >
                </nav>
            {/if}
            {#if toolTitle}
                {#if exploring}
                    <div class="motion-title">
                        <div>
                            <p class="category">
                                {toolTitle}{current ? ' · ' + current.group : ''}
                            </p>
                            <h1>{current?.name ?? 'UI 장면 실험'}</h1>
                        </div>
                        <select
                            aria-label="실험 항목"
                            value={current?.id ?? ''}
                            onchange={(e) => goto(motionHref(e.currentTarget.value))}
                        >
                            {#if tool === 'tokens'}<option value="">UI 장면 실험</option>{/if}
                            {#each motionItems as item (item.id)}<option value={item.id}
                                    >{item.name}</option
                                >{/each}
                        </select>
                    </div>
                    {#if foundation}<p class="description">{foundation.label}</p>{/if}
                    {#if pattern}<a
                            class="return"
                            href={'?view=motion&lab=patterns&pattern=' +
                                encodeURIComponent(pattern)}>← {pattern} 비교로 돌아가기</a
                        >{/if}
                    <TokenLab
                        demo={primitive ?? foundation?.demo}
                        {foundation}
                        bind:compare
                        bind:tokens
                        bind:scene
                        bind:speed
                    />
                {:else}
                    <h1>{toolTitle}</h1>
                    <PatternInventory
                        bind:compare
                        {tokens}
                        {speed}
                        {pattern}
                        {url}
                        bind:scene
                        bind:query={patternQuery}
                        bind:category
                    />
                {/if}
            {:else}
                <p class="category">{active.group}</p>
                <div class="title">
                    <h1>{active.name}</h1>
                    {#each active.roles as role (role)}
                        <a
                            class="role"
                            title={meanings[role]}
                            href={url(active.name, true) + '&level=' + encodeURIComponent(role)}
                            onclick={() =>
                                (menuOpen = window.matchMedia('(max-width: 940px)').matches)}
                            >{role}</a
                        >
                    {/each}
                </div>
                <p class="description">{active.description}</p>

                {#if experiment}
                    {#key experiment}<Comparison name={experiment} {url} />{/key}
                {/if}

                {#if originals.length && import.meta.env.MODE !== 'pages'}
                    {#key active.name}
                        <details class="original" bind:open={originalOpen}>
                            <summary>QUILT 원본 미리보기 <ChevronRight size={16} /></summary>
                            {#if originalOpen}
                                <p>
                                    로컬 자료 서버가 필요합니다. <code
                                        >node data/design-references/code/serve.cjs</code
                                    >
                                </p>
                                {#each originals as ref (ref.link)}
                                    {#if ref.link}
                                        <a href={ref.link} target="_blank" rel="noreferrer"
                                            >{ref.files.join(' · ')} <ArrowUpRight size={14} /></a
                                        >
                                        <iframe
                                            title={'QUILT 원본 · ' + ref.files.join(' · ')}
                                            src={ref.link}
                                            loading="lazy"
                                        ></iframe>
                                    {/if}
                                {/each}
                            {/if}
                        </details>
                    {/key}
                {/if}
                <Composition {active} {url} expanded={atomic || !experiment} />
                <section class="references">
                    <div class="reference-heading">
                        <h2>레퍼런스</h2>
                        {#if import.meta.env.MODE !== 'pages'}
                            <a href="http://127.0.0.1:5210/" target="_blank" rel="noreferrer"
                                ><Library size={16} />로컬 자료 전체<ArrowUpRight size={14} /></a
                            >
                        {/if}
                    </div>
                    <div class="sources">
                        {#each references as { link, title, files } (link ?? files[0])}
                            {#if link}
                                <a href={link} target="_blank" rel="noreferrer">
                                    <strong>{title}</strong><span>{files.join(' · ')}</span
                                    ><ArrowUpRight size={15} />
                                </a>
                            {:else}
                                <span
                                    >{title} · {files.join(' · ')}<small
                                        >{import.meta.env.MODE === 'pages'
                                            ? '참고 자료'
                                            : 'apps/admin/src'}</small
                                    ></span
                                >
                            {/if}
                        {:else}
                            <p>아직 연결된 자료가 없습니다.</p>
                        {/each}
                    </div>
                    {#if import.meta.env.MODE !== 'pages'}
                        <details class="guide">
                            <summary>로컬 자료 실행 방법</summary>
                            <p>
                                레퍼런스를 저장한 컴퓨터에서 저장소 루트를 열고 아래 명령을
                                실행하세요. 외부 예제와 기존 QUILT는 로컬 서버의 해당 화면에서
                                열립니다.
                            </p>
                            <code>node data/design-references/code/serve.cjs</code>
                        </details>
                    {/if}
                </section>
                {#if !experiment}
                    <section class="related">
                        <h2>같은 영역의 다른 UI</h2>
                        <div class="flex flex-wrap gap-2">
                            {#each related as item (item.name)}
                                <a href={url(item.name)}>{item.name}</a>
                            {/each}
                        </div>
                    </section>
                {/if}
            {/if}
        </main>
    </div>
</div>

<style>
    .lab {
        --blue: light-dark(#3883f5, #69a6ff);
        --ink-blue: light-dark(#1665d8, #89baff);
        --line: color-mix(in srgb, var(--foreground) 10%, transparent);
        --wash: color-mix(in srgb, var(--blue) 11%, transparent);
        --header: 62px;
        background: var(--chrome-soft);
        color: var(--foreground);
        font-size: 14px;
        min-height: 100dvh;
    }
    header,
    nav,
    .brand,
    nav a,
    header button,
    .search,
    .entry,
    summary,
    .reference-heading,
    .references a {
        display: flex;
        align-items: center;
    }
    header {
        position: sticky;
        top: 0;
        z-index: 5;
        background: var(--chrome-soft);
        height: var(--header);
        padding: 0 18px;
        gap: 8px;
    }
    nav {
        margin-left: auto;
        gap: 10px;
    }
    nav a,
    header button {
        font-size: 13px;
        font-weight: 550;
        gap: 7px;
        height: 36px;
        padding: 0 10px;
        border-radius: 9px;
    }
    nav a:hover,
    header button:hover,
    .entry:hover,
    aside summary:hover,
    .related a:hover,
    .sources a:hover {
        background: var(--wash);
        color: var(--ink-blue);
    }
    .brand {
        gap: 7px;
    }
    [data-mode='dark'] .brand img {
        filter: brightness(0) invert(1);
    }
    .brand span {
        margin-left: 5px;
        padding-left: 13px;
        border-left: 1px solid var(--line);
        font-weight: 650;
    }
    .body {
        display: grid;
        grid-template-columns: 260px minmax(0, 1fr);
        background: var(--background);
        border-top-left-radius: 24px;
        min-height: calc(100dvh - var(--header));
    }
    aside {
        height: calc(100dvh - var(--header));
        position: sticky;
        top: var(--header);
        overflow: auto;
        padding: 0 16px 32px;
        scrollbar-width: thin;
    }
    aside::after {
        content: '';
        position: fixed;
        top: calc(var(--header) + 20px);
        left: 259px;
        width: 1px;
        bottom: 20px;
        background: var(--line);
    }
    .preview-filter,
    .original summary,
    .original a {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        font-weight: 550;
    }
    .preview-filter {
        padding: 5px 8px;
        color: var(--muted-foreground);
        cursor: pointer;
    }
    .preview-filter input {
        accent-color: var(--blue);
        width: 15px;
        height: 15px;
    }
    .preview-filter span {
        margin-left: auto;
        font-variant-numeric: tabular-nums;
    }
    .original {
        margin-top: 22px;
        border: 1px solid var(--line);
        border-radius: 14px;
        padding: 14px 18px;
    }
    .original p {
        margin: 12px 0;
        color: var(--muted-foreground);
        font-size: 12px;
        overflow-wrap: anywhere;
    }
    .original a {
        color: var(--ink-blue);
        margin: 12px 0;
        overflow-wrap: anywhere;
    }
    .original iframe {
        width: 100%;
        height: 480px;
        border-radius: 10px;
        border: 1px solid var(--line);
    }
    .filters {
        display: grid;
        gap: 9px;
        padding: 20px 2px 12px;
        background: var(--background);
        position: sticky;
        top: 0;
        border-radius: 20px 0 0;
    }
    .view-switch {
        background: var(--chrome-soft);
        border-radius: 10px;
        padding: 3px;
        gap: 2px;
        margin: 0 0 4px;
    }
    .view-switch a {
        flex: 1;
        justify-content: center;
        height: 31px;
        color: var(--muted-foreground);
    }
    .view-switch a[aria-current] {
        background: var(--surface-solid);
        color: var(--foreground);
        box-shadow: var(--panel-shadow);
        font-weight: 650;
    }
    .title {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 7px;
    }
    .title h1 {
        margin-right: 5px;
    }
    .role,
    .count,
    .hint {
        font-size: 12px;
        color: var(--muted-foreground);
    }
    .role {
        border-radius: 7px;
        background: var(--chrome-soft);
        padding: 4px 8px;
        font-weight: 550;
    }
    .role:hover {
        background: var(--wash);
        color: var(--ink-blue);
    }
    .hint {
        padding: 2px 10px 10px;
        line-height: 1.55;
        word-break: keep-all;
    }
    .count {
        margin-left: auto;
    }
    .search,
    aside select {
        background: var(--chrome-soft);
        border-radius: 10px;
        padding: 0 11px;
        height: 38px;
        gap: 8px;
        color: var(--muted-foreground);
        font-size: 13px;
    }
    aside select {
        background-color: var(--background);
        padding-right: 32px;
        border: 1px solid var(--line);
        width: 100%;
    }
    .search input {
        padding: 0;
        width: 100%;
        border: 0;
        background: none;
        font-size: inherit;
        color: var(--foreground);
        box-shadow: none;
        outline: 0;
    }
    .search:focus-within {
        outline: 2px solid var(--blue);
    }
    aside h2 {
        margin: 16px 9px 8px;
        font-size: 12px;
        font-weight: 650;
        color: var(--muted-foreground);
    }
    aside h2 span {
        margin-left: 4px;
        font-variant-numeric: tabular-nums;
    }
    .entry,
    aside summary {
        gap: 10px;
        border-radius: 10px;
        padding: 9px 11px;
        font-size: 13px;
        font-weight: 550;
        min-height: 38px;
    }
    .entry[aria-current='page'],
    .related a {
        color: var(--ink-blue);
        background: var(--wash);
        font-weight: 650;
    }
    summary {
        cursor: pointer;
        justify-content: space-between;
        list-style: none;
    }
    summary::-webkit-details-marker {
        display: none;
    }
    details[open] > summary :global(svg) {
        rotate: 90deg;
    }
    aside details .entry {
        padding-left: 20px;
        color: var(--muted-foreground);
    }
    .live,
    .clear {
        color: var(--ink-blue);
        font-size: 12px;
        margin-left: auto;
    }
    main {
        padding: 32px clamp(24px, 3vw, 60px) 64px;
        container: workspace / inline-size;
        min-width: 0;
    }
    .category {
        font-weight: 550;
        font-size: 13px;
        color: var(--muted-foreground);
    }
    h1 {
        font-size: 25px;
        font-weight: 700;
        margin: 5px 0;
        letter-spacing: -0.035em;
    }
    .description,
    .guide,
    .sources span {
        color: var(--muted-foreground);
    }
    .references,
    .related {
        margin-top: 32px;
    }
    .reference-heading {
        justify-content: space-between;
    }
    main h2 {
        font-size: 16px;
        font-weight: 650;
    }
    .reference-heading a {
        gap: 6px;
        color: var(--muted-foreground);
        font-size: 13px;
    }
    .reference-heading a:hover {
        color: var(--ink-blue);
    }
    .sources {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 14px;
    }
    .sources a,
    .sources > span {
        min-width: 0;
        padding: 12px 15px;
        border: 1px solid var(--line);
        border-radius: 12px;
        font-size: 13px;
        gap: 10px;
        flex-wrap: wrap;
    }
    .sources strong {
        font-weight: 600;
    }
    .sources :global(svg) {
        color: var(--muted-foreground);
    }
    .guide {
        font-size: 12px;
        margin-top: 16px;
    }
    .guide summary {
        justify-content: start;
        width: fit-content;
        text-decoration: underline;
        text-underline-offset: 3px;
    }
    .guide p {
        margin: 8px 0;
    }
    code {
        overflow-wrap: anywhere;
    }
    .related {
        border-block: 1px solid var(--line);
        padding: 22px 0;
    }
    .related h2 {
        font-size: 14px;
        margin-bottom: 14px;
    }
    .related a {
        font-size: 13px;
        padding: 7px 12px;
        border-radius: 10px;
    }
    .menu {
        display: none;
    }
    @media (max-width: 940px) {
        .menu {
            display: flex;
        }
        .body {
            display: block;
        }
        aside,
        .hiddenOnMobile,
        aside::after {
            display: none;
        }
        aside.open {
            display: block;
        }
        main {
            padding: 22px 16px 48px;
        }
        nav span {
            display: none;
        }
        header {
            padding: 0 8px;
            gap: 2px;
        }
        nav {
            gap: 0;
        }
        .brand span {
            margin-left: 1px;
            padding-left: 8px;
            font-size: 12px;
        }
        nav a,
        header button {
            padding: 0 8px;
        }
    }
    @media (max-width: 390px) {
        .brand img:nth-child(2) {
            display: none;
        }
    }
    .motion-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
    }
    .motion-title select {
        background: var(--background);
        color: var(--foreground);
        border-radius: 10px;
        border: 1px solid var(--line);
        padding: 8px;
        font-size: 13px;
        max-width: 100%;
    }
    .motion-tools {
        display: flex;
        flex-wrap: wrap;
        gap: 20px;
        border-bottom: 1px solid var(--line);
        margin-bottom: 22px;
    }
    .motion-tools a {
        font-size: 14px;
        padding: 0 0 10px;
        border-bottom: 2px solid transparent;
        border-radius: 0;
        height: auto;
        color: var(--muted-foreground);
    }
    .motion-tools a[aria-current] {
        color: var(--blue);
        border-color: currentColor;
    }
    .return {
        display: inline-block;
        margin-top: 12px;
        color: var(--ink-blue);
        font-size: 14px;
    }
    @container workspace (max-width:540px) {
        .motion-tools {
            gap: 10px;
        }
        .motion-tools a {
            font-size: 12px;
        }
        .motion-title h1 {
            font-size: 21px;
        }
        .motion-title select {
            max-width: 138px;
        }
    }
</style>
