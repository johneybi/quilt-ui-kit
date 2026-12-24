<script lang="ts">
    import { resolve } from '$app/paths';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
    import { Button } from '$lib/components/ui/button';
    import { Card, CardContent } from '$lib/components/ui/card';
    import { PostList } from '$lib/components/community';
    import { demoNow, demoPosts } from './demo-data';

    let {
        label,
        mode,
        palette,
        density
    }: {
        label: string;
        mode: 'light' | 'dark';
        palette: 'dusty' | 'olive';
        density: 'compact' | 'default' | 'comfortable';
    } = $props();

    const menuId = $props.id();
    const sorts = [
        { key: 'views', label: '조회순' },
        { key: 'comments', label: '댓글순' }
    ] as const;
    let sort = $state.raw<(typeof sorts)[number]>(sorts[0]);
    const posts = [demoPosts[0], demoPosts[5], demoPosts[7]];
    const views = posts.reduce((total, post) => total + post.views, 0);
    let sorted = $derived([...posts].sort((a, b) => b[sort.key] - a[sort.key]));
</script>

<section aria-label={label} class="min-w-0 space-y-3">
    <div class="grid grid-cols-3 gap-2">
        <label
            >팔레트
            <select bind:value={palette}>
                <option value="dusty">Dusty</option>
                <option value="olive">Olive</option>
            </select>
        </label>
        <label
            >모드
            <select bind:value={mode}>
                <option value="light">라이트</option>
                <option value="dark">다크</option>
            </select>
        </label>
        <label
            >밀도
            <select bind:value={density}>
                <option value="compact">촘촘하게</option>
                <option value="default">기본</option>
                <option value="comfortable">여유롭게</option>
            </select>
        </label>
    </div>
    <Card data-mode={mode} data-palette={palette} data-density={density} class="border shadow-none">
        <CardContent class="gap-(--stack-gap) grid min-w-0">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <h4 class="text-quilt-card font-semibold">게시글 통계</h4>
                <Button variant="outline" popovertarget={menuId} aria-label="게시글 정렬">
                    {sort.label}<ChevronDown aria-hidden="true" />
                </Button>
                <div
                    id={menuId}
                    popover="auto"
                    class="bg-popover text-popover-foreground m-auto w-40 rounded-xl border p-1 shadow-lg"
                >
                    {#each sorts as item (item.key)}
                        <button
                            type="button"
                            aria-pressed={sort.key === item.key}
                            class="hover:bg-muted aria-pressed:bg-brand-subtle aria-pressed:text-brand h-(--control-height) w-full rounded-lg px-3 text-left text-sm"
                            popovertarget={menuId}
                            popovertargetaction="hide"
                            onclick={() => (sort = item)}>{item.label}</button
                        >
                    {/each}
                </div>
            </div>
            <div class="bg-brand-subtle text-brand p-(--stack-gap) rounded-xl">
                <p class="text-sm font-medium">누적 조회수</p>
                <p class="text-quilt-metric font-bold tabular-nums leading-tight">
                    {views.toLocaleString('ko-KR')}
                </p>
            </div>
            <PostList posts={sorted} now={demoNow} />
            <Button href={resolve('/free')} variant="brand"
                >전체 글 보기<ArrowUpRight aria-hidden="true" /></Button
            >
        </CardContent>
    </Card>
</section>

<style>
    label {
        color: var(--muted-foreground);
        font-size: 0.75rem;
        min-width: 0;
    }
    select {
        display: block;
        margin-top: 0.25rem;
        width: 100%;
        height: 2.25rem;
        padding-inline: 0.25rem;
        border: 1px solid var(--input);
        border-radius: var(--radius-md);
        background: var(--background);
        color: var(--foreground);
        font-size: 0.875rem;
    }
    @supports (position-area: bottom) {
        [popover] {
            inset: auto;
            position-area: bottom span-left;
            position-try-fallbacks: flip-block, flip-inline;
            justify-self: end;
            margin: 0.25rem 0;
        }
    }
</style>
