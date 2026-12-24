<script lang="ts">
    import { page } from '$app/state';
    import ArrowLeft from '@lucide/svelte/icons/arrow-left';
    import { PostList } from '$lib/components/community';
    import { demoNow, demoPosts } from '$lib/components/design-system/demo-data';
    import ThemePreview from '$lib/components/design-system/theme-preview.svelte';
    import CommentPreview from '$lib/components/design-system/comment-preview.svelte';
    import { allViews, viewHref, type LabView } from './lab-navigation';

    let { view }: { view: LabView } = $props();
    const title = $derived(allViews.find((item) => item.key === view)?.label);
    const scale = [0, 25, 50, 75, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
    const surfaces = [
        ['chrome-soft', '상단 헤더'],
        ['canvas-plain', '목록 · 일반 본문'],
        ['canvas-grouped', '개요 · 상세']
    ] as const;
    const layers = [
        ['surface-solid', '기본', 'none'],
        ['surface-panel', '카드', 'var(--panel-shadow)'],
        ['surface-overlay', '팝오버', 'var(--overlay-shadow)']
    ] as const;
    let query = $state('');
    const posts = $derived.by(() => {
        const keyword = query.trim().toLowerCase();
        const list = demoPosts
            .filter((post) => (post.title + ' ' + post.author).toLowerCase().includes(keyword))
            .map((post) => ({
                ...post,
                href: viewHref(view) + '&post=' + encodeURIComponent(post.id)
            }));
        if (view === 'popular') list.sort((a, b) => b.likes - a.likes);
        if (view === 'discussed') list.sort((a, b) => b.comments - a.comments);
        return list;
    });
    const selected = $derived(
        demoPosts.find((post) => post.id === page.url.searchParams.get('post'))
    );
</script>

{#if view === 'colors'}
    <h1>{title}</h1>
    <section class="surface">
        <h2>화면 배경</h2>
        <div class="grid gap-4 sm:grid-cols-3">
            {#each surfaces as [token, label] (token)}
                <div>
                    <div class="swatch" style:background={'var(--' + token + ')'}></div>
                    <span class="text-sm font-semibold">{label}</span>
                    <code class="text-muted-foreground block text-xs">--{token}</code>
                </div>
            {/each}
        </div>
    </section>
    <section class="surface">
        <h2>표면과 그림자</h2>
        <div class="bg-(--lab-well) grid gap-5 rounded-2xl p-5 sm:grid-cols-3">
            {#each layers as [token, label, shadow] (token)}
                <div
                    class="rounded-xl p-4"
                    style:background={'var(--' + token + ')'}
                    style:box-shadow={shadow}
                >
                    <span class="text-sm font-semibold">{label}</span>
                    <code class="text-muted-foreground block text-xs">--{token}</code>
                </div>
            {/each}
        </div>
    </section>
    <section class="surface">
        <h2>Dusty</h2>
        <div class="grid grid-cols-4 gap-4 sm:grid-cols-7">
            {#each scale as shade (shade)}
                <div>
                    <div class="swatch" style:background={'var(--neutral-' + shade + ')'}></div>
                    <span class="text-sm font-semibold">{shade}</span>
                </div>
            {/each}
        </div>
    </section>
    <section class="surface">
        <h2>의미별 색상</h2>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {#each [['accent', '강조'], ['good', '성공'], ['warn', '주의'], ['bad', '오류']] as [token, label] (token)}
                <div>
                    <div class="swatch" style:background={'var(--lab-' + token + ')'}></div>
                    <span class="text-sm font-semibold">{label}</span>
                </div>
            {/each}
        </div>
    </section>
{:else if view === 'themes'}
    <h1>{title}</h1>
    <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ThemePreview label="테마 A" mode="light" palette="dusty" density="default" />
        <ThemePreview label="테마 B" mode="dark" palette="olive" density="default" />
    </div>
{:else if view === 'comments'}
    <h1>{title}</h1>
    <section class="surface"><CommentPreview /></section>
{:else if selected}
    <a
        href={viewHref(view)}
        class="text-muted-foreground mb-5 inline-flex items-center gap-2 text-sm"
        ><ArrowLeft size={16} />{title}</a
    >
    <article class="surface">
        <h1>{selected.title}</h1>
        <p class="text-muted-foreground text-sm">
            {selected.author} · 조회 {selected.views} · 공감 {selected.likes}
        </p>
        <p class="mt-6 whitespace-pre-line text-[15px] leading-7">{selected.excerpt}</p>
    </article>
{:else}
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1>{title}</h1>
        <input
            type="search"
            aria-label="제목 또는 글쓴이 검색"
            placeholder="제목 또는 글쓴이 검색"
            bind:value={query}
            class="bg-background border-border h-10 w-full rounded-xl border px-4 text-sm sm:w-64"
        />
    </div>
    <PostList
        {posts}
        now={demoNow}
        emptyTitle="검색 결과가 없어요"
        emptyDescription="제목이나 글쓴이를 다시 확인해 주세요."
    />
{/if}

<style>
    h1 {
        font-size: 24px;
        font-weight: 700;
        letter-spacing: -0.03em;
    }
    h1 + .grid {
        margin-top: 20px;
    }
    article h1 {
        margin-bottom: 20px;
    }
    h2 {
        font-weight: 650;
        margin-bottom: 16px;
    }
    .surface {
        background: var(--surface-panel);
        padding: var(--lab-pad);
        box-shadow: var(--panel-shadow);
        border-radius: var(--lab-radius);
        margin-top: 16px;
    }
    .swatch {
        height: 84px;
        box-shadow: inset 0 0 0 1px var(--lab-line);
        border-radius: 12px;
        margin-bottom: 8px;
    }
</style>
