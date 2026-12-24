<script lang="ts">
    import { resolve } from '$app/paths';
    import { Button } from '$lib/components/ui/button';
    import { Input } from '$lib/components/ui/input';
    import { NeoKeyButton } from '$lib/components/ui/neo-key-button';
    import { PillTabs } from '$lib/components/ui/pill-tabs';
    import { Pagination } from '$lib/components/ui/pagination';
    import * as Accordion from '$lib/components/ui/accordion';
    import { PostList } from '$lib/components/community';
    import { demoPosts, demoNow } from '$lib/components/design-system/demo-data';
    import Heart from '@lucide/svelte/icons/heart';
    import Check from '@lucide/svelte/icons/check';
    import Plus from '@lucide/svelte/icons/plus';
    import Search from '@lucide/svelte/icons/search';
    import SlidingPill from '../overview-lab/sliding-pill.svelte';
    import MetricCard from './metric-card.svelte';
    import { previews, type PreviewName } from './previews';
    import './studies.css';
    import Layout from './layout-samples.svelte';
    import Navigation from './navigation.svelte';
    import Commands from './commands.svelte';
    import Forms from './forms.svelte';
    import Lists from './lists.svelte';
    import Content from './content.svelte';
    import States from './states.svelte';
    import Charts from './charts.svelte';
    import Workflow from './workflow.svelte';
    import Motion from './motion-samples.svelte';
    import './motion.css';
    const studies = {
        motion: Motion,
        layout: Layout,
        navigation: Navigation,
        commands: Commands,
        forms: Forms,
        lists: Lists,
        content: Content,
        states: States,
        charts: Charts,
        workflow: Workflow
    };
    import Actions from './actions.svelte';
    import Fields from './fields.svelte';
    import Identity from './identity.svelte';
    import Feedback from './feedback.svelte';
    import type { Experiment, featured } from './inventory';
    import { getLabReport } from '../overview-lab/lab-data';
    let {
        name,
        variant,
        contextual,
        replay
    }: { name: Experiment; variant: number; contextual: boolean; replay: number } = $props();
    const previewName = $derived(name in previews ? (name as PreviewName) : undefined);
    const titles: Record<keyof typeof featured, string> = {
        '지표 카드': '스토어 개요',
        '표면과 투명도': '스토어 개요',
        '기본 버튼': '프로젝트 준비 목록',
        '입체 공감 버튼': '게시글 반응',
        '필 탭': '최근 주문',
        '한 줄 입력': '프로필 설정',
        '검색 필드': '게시판 검색',
        '접고 펴는 행': '자주 묻는 질문',
        '촘촘한 텍스트 목록': '커뮤니티',
        '페이지 번호': '최신 게시글'
    };
    const tasks = ['자료 조사', '시안 제작', '사용성 검토'];
    const orders = getLabReport('week')?.activity ?? [];
    let filter = $state('');

    const sizes = ['sm', 'default', 'lg'] as const;
    let added = $state(sizes.map(() => false));
    let selected = $state(false);
    let text = $state('');
    let submitted = $state('');
    let current = $state(1);
    const tabs = [
        { id: 'all', label: '전체' },
        { id: 'order', label: '주문' },
        { id: 'refund', label: '환불' }
    ];
    let tab = $state('all');
    const faqs = [
        ['주문 내역은 어디서 볼 수 있나요?', '대시보드의 주문 메뉴에서 기간별로 확인할 수 있어요.'],
        ['주문을 취소할 수 있나요?', '발송 전까지 주문 상세에서 취소할 수 있어요.'],
        ['환불은 언제 처리되나요?', '결제 수단에 따라 영업일 기준 3~5일 정도 걸려요.']
    ];
</script>

<div class="sample" class:contextual>
    {#if contextual}
        <h3>{previewName ? previews[previewName].title : titles[name as keyof typeof featured]}</h3>
        {#if name === '입체 공감 버튼'}
            <p class="text-sm">{demoPosts[0].title}</p>
            <p class="text-muted-foreground mb-4 text-xs">
                {demoPosts[0].author} · 공감 {selected ? 13 : 12}
            </p>
        {:else if name === '페이지 번호'}
            <PostList
                posts={demoPosts.slice((current - 1) * 5, current * 5)}
                now={demoNow}
                density="compact"
            />
        {:else if name === '촘촘한 텍스트 목록'}
            <Input
                type="search"
                aria-label="게시글 제목 검색"
                placeholder="제목 검색"
                bind:value={filter}
            />
        {:else if name === '한 줄 입력'}
            <p class="text-muted-foreground text-sm">미리보기 · {text.trim() || '이름 없음'}</p>
        {/if}
    {/if}
    <div class="specimen">
        {#if previewName}
            {@const group = previews[previewName].group}
            {#if group === 'actions'}<Actions name={previewName} {variant} {contextual} />
            {:else if group === 'fields'}<Fields name={previewName} {variant} {contextual} />
            {:else if group === 'identity'}<Identity name={previewName} {variant} {contextual} />
            {:else if group === 'feedback'}<Feedback name={previewName} {variant} {contextual} />
            {:else}
                {@const Study = studies[group]}
                <div class="study" data-v={variant} class:embedded={contextual}>
                    {#key name === '초기 진입 순서' || name === '목록 등장 순서' ? replay : 0}
                        <Study name={previewName} {variant} {contextual} />
                    {/key}
                </div>
            {/if}
        {:else if name === '지표 카드'}
            <MetricCard {contextual} chart={variant} />
        {:else if name === '표면과 투명도'}
            <MetricCard {contextual} surface={variant} />
        {:else if name === '기본 버튼'}
            <div class="actions" class:wide={contextual}>
                {#each sizes as size, i (size)}
                    <div class="action">
                        {#if contextual}{tasks[i]}{/if}<Button
                            {size}
                            variant={variant === 0 ? 'brand' : variant === 1 ? 'outline' : 'ghost'}
                            aria-pressed={added[i]}
                            onclick={() => (added[i] = !added[i])}
                        >
                            {#if added[i]}<Check />{:else}<Plus />{/if}<span
                                >{added[i] ? '추가됨' : '항목 추가'}</span
                            >
                        </Button>
                    </div>
                {/each}
            </div>
        {:else if name === '입체 공감 버튼'}
            {#snippet icon()}
                <Heart
                    size={21}
                    fill={selected ? 'currentColor' : 'none'}
                    class={selected ? 'text-rose-500' : ''}
                />
            {/snippet}
            {#if variant === 0}
                <NeoKeyButton bind:liked={selected} aria-pressed={selected} aria-label="공감"
                    >{@render icon()}</NeoKeyButton
                >
            {:else}
                <Button
                    aria-label="공감"
                    aria-pressed={selected}
                    variant={variant === 1 ? 'outline' : 'ghost'}
                    class="rounded-full"
                    size={variant === 1 ? 'icon' : 'default'}
                    onclick={() => (selected = !selected)}
                >
                    {@render icon()}{#if variant === 2}<span class="likes"
                            >공감 {selected ? 13 : 12}</span
                        >{/if}
                </Button>
            {/if}
        {:else if name === '필 탭'}
            {#if variant === 0}
                <PillTabs items={tabs} bind:value={tab} label="주문 유형" />
            {:else if variant === 1}
                <SlidingPill
                    options={tabs}
                    value={tab}
                    onChange={(id) => (tab = id)}
                    ariaLabel="주문 유형"
                />
            {:else}
                <div class="border-border flex gap-5 border-b" role="group" aria-label="주문 유형">
                    {#each tabs as item (item.id)}
                        <button
                            class="tab"
                            aria-pressed={tab === item.id}
                            onclick={() => (tab = item.id)}>{item.label}</button
                        >
                    {/each}
                </div>
            {/if}
        {:else if name === '한 줄 입력'}
            <label class="grid w-full max-w-xs gap-2 text-sm font-semibold">
                <span>표시 이름</span>
                <Input
                    bind:value={text}
                    placeholder="이름을 입력하세요"
                    maxlength={20}
                    class={variant === 1
                        ? 'bg-muted border-transparent'
                        : variant === 2
                          ? 'rounded-none border-x-0 border-t-0 bg-transparent px-0 shadow-none'
                          : ''}
                />
                <span class="text-muted-foreground text-right text-xs font-normal"
                    >{text.length} / 20</span
                >
            </label>
        {:else if name === '검색 필드'}
            {@const keyword = (variant === 1 ? submitted : text).trim().toLowerCase()}
            <form
                class="w-full max-w-sm"
                onsubmit={(event) => {
                    event.preventDefault();
                    submitted = text;
                }}
            >
                <div class="relative flex items-center gap-2">
                    {#if variant !== 1}<Search
                            size={16}
                            class="text-muted-foreground absolute left-3"
                        />{/if}
                    <Input
                        type="search"
                        aria-label="게시글 검색"
                        placeholder="제목 또는 글쓴이 검색"
                        bind:value={text}
                        oninput={() => (submitted = '')}
                        class={variant === 1 ? '' : variant === 2 ? 'rounded-full pl-9' : 'pl-9'}
                    />
                    {#if variant === 1}<Button type="submit">검색</Button>{/if}
                </div>
                <div aria-live="polite">
                    {#if keyword}
                        {@const results = demoPosts.filter((p) =>
                            (p.title + ' ' + p.author).toLowerCase().includes(keyword)
                        )}
                        <p class="text-muted-foreground my-3 text-sm">
                            검색 결과 {results.length}개
                        </p>
                        {#each results as post (post.id)}
                            <a class="block truncate py-2 text-sm hover:underline" href={post.href}
                                >{post.title}</a
                            >
                        {/each}
                    {/if}
                </div>
            </form>
        {:else if name === '접고 펴는 행'}
            <Accordion.Root type="single" class="w-full max-w-md">
                {#each faqs as [question, answer] (question)}
                    <Accordion.Item
                        value={question}
                        class={variant === 1
                            ? 'bg-card mb-2 rounded-xl border px-4'
                            : variant === 2
                              ? 'data-[state=open]:bg-muted rounded-lg border-none px-3'
                              : ''}
                    >
                        <Accordion.Trigger>{question}</Accordion.Trigger>
                        <Accordion.Content>{answer}</Accordion.Content>
                    </Accordion.Item>
                {/each}
            </Accordion.Root>
        {:else if name === '촘촘한 텍스트 목록'}
            <div class="w-full" style:--post-row-padding="0.8125rem">
                <PostList
                    posts={demoPosts
                        .filter((post) => !contextual || post.title.includes(filter.trim()))
                        .slice(0, 5)}
                    now={demoNow}
                    density={variant === 1 ? 'compact' : variant === 2 ? 'comfortable' : undefined}
                />
            </div>
        {:else if name === '페이지 번호'}
            {#if variant === 0}
                <Pagination page={current} totalPages={5} onpagechange={(n) => (current = n)} />
            {:else}
                <div class="flex flex-wrap items-center justify-center gap-3 text-sm">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={current === 1}
                        onclick={() => current--}>이전</Button
                    >
                    {#if variant === 1}
                        <span aria-live="polite">{current} / 5</span>
                    {:else}
                        <select
                            aria-label="페이지 선택"
                            bind:value={current}
                            class="bg-background rounded-md"
                        >
                            {#each [1, 2, 3, 4, 5] as n (n)}<option value={n}>{n} / 5</option
                                >{/each}
                        </select>
                    {/if}
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={current === 5}
                        onclick={() => current++}>다음</Button
                    >
                </div>
            {/if}
        {/if}
    </div>
    {#if contextual}
        {#if name === '필 탭'}
            {#each orders
                .filter((order) => tab === 'all' || (tab === 'refund') === order.amount < 0)
                .slice(0, 3) as order (order.id)}
                <div class="summary">
                    <span>{order.name} · {order.amount < 0 ? '환불' : '주문'}</span><strong
                        >{order.amount.toLocaleString('ko-KR')}원</strong
                    >
                </div>
            {/each}
        {:else if name === '검색 필드' && !(variant === 1 ? submitted : text).trim()}
            <PostList posts={demoPosts.slice(0, 3)} now={demoNow} density="compact" />
        {:else if name === '기본 버튼'}
            <p class="text-muted-foreground text-xs" aria-live="polite">
                {added.filter(Boolean).length}개 항목 선택
            </p>
        {:else if name === '접고 펴는 행'}
            <a class="text-sm underline" href={resolve('/free')}>커뮤니티에서 더 보기</a>
        {/if}
    {/if}
</div>

<style>
    .sample,
    .specimen {
        display: contents;
    }
    .sample.contextual {
        display: grid;
        width: min(100%, 450px);
        grid-template-columns: minmax(0, 1fr);
        gap: 14px;
        align-items: center;
        padding: 18px;
        background: var(--canvas-plain);
        box-shadow: var(--panel-shadow);
        border-radius: 16px;
    }
    .contextual .specimen {
        display: grid;
        gap: 10px;
        grid-template-columns: minmax(0, 1fr);
        justify-items: center;
    }
    .sample h3 {
        font-size: 16px;
        font-weight: 650;
    }
    .summary,
    .action {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
    }
    .summary {
        font-size: 13px;
        border-top: 1px solid var(--line);
        padding-top: 12px;
    }
    .actions {
        display: grid;
        justify-items: center;
        gap: 20px;
    }
    .actions.wide {
        width: 100%;
        justify-items: stretch;
    }

    .tab {
        padding: 8px 4px;
        font-weight: 600;
        font-size: 14px;
        border-bottom: 2px solid transparent;
    }
    .tab[aria-pressed='true'] {
        color: var(--ink-blue);
        border-color: var(--blue);
    }
    :global([data-slot='design-lab'] .lab-segmented) {
        background: var(--muted);
    }
    :global([data-slot='design-lab'] .lab-segmented-pill) {
        background: var(--surface-solid);
        box-shadow: var(--panel-shadow);
    }
</style>
