<script lang="ts">
    import SelectionMarker from '../overview-lab/selection-marker.svelte';
    import type { PreviewProps } from './previews';
    import Keycap from './keycap.svelte';
    import Steps from './steps.svelte';
    import List from '@lucide/svelte/icons/list';
    import Grid from '@lucide/svelte/icons/layout-grid';
    import ArrowLeft from '@lucide/svelte/icons/arrow-left';
    import { Input } from '$lib/components/ui/input';
    let { name, variant, contextual }: PreviewProps = $props();
    let selected = $state(0);
    let position = $state(2);
    let search = $state(false);
    let query = $state('');
    const path = ['내 파일', '디자인', '시안'];
    const people = ['강민서', '나지우', '도윤', '박하늘', '이수진'];
    const labels = $derived(
        name === '섹션 탭'
            ? ['전체', '댓글', '공감']
            : name === '가로 스크롤 칩'
              ? ['전체', '의류', '액세서리', '가방', '신발', '소품', '문구', '주방']
              : name === '토글 버튼 그룹'
                ? ['오늘', '7일', '30일']
                : ['목록', '격자']
    );
    const steps = ['결제', '준비', '배송', '완료'];
    function shortcut(e: KeyboardEvent) {
        if (e.key === 'Escape') search = false;
        if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            search = !search;
        }
    }
</script>

{#if name === '키캡'}
    <div class="center">
        {#each contextual ? ['Ctrl', 'K', 'Esc'] : ['⌘', 'K', '↵'] as key (key)}<Keycap
                label={key}
                {variant}
            />{/each}
    </div>
{:else if name === '단축키 안내'}
    <div role="group" aria-label="검색 단축키">
        <button
            class="spread w-full"
            onkeydown={shortcut}
            aria-expanded={search}
            onclick={() => (search = !search)}
            ><strong>검색</strong><span class="cluster"
                ><Keycap label="Ctrl" {variant} /><Keycap label="K" {variant} /></span
            ></button
        >
        {#if search}<Input
                type="search"
                aria-label="문서 검색"
                onkeydown={shortcut}
                bind:value={query}
                placeholder="문서 검색"
            />
            {#each path.filter((p) => p.includes(query)) as result (result)}<p>{result}</p>{:else}<p
                >
                    결과 없음
                </p>{/each}{/if}
    </div>
    {#if contextual}<div class="spread">닫기<Keycap label="Esc" {variant} /></div>{/if}
{:else if name === '경로와 복귀'}
    <nav class="cluster" aria-label="파일 경로">
        {#if variant !== 0}<button
                aria-label="상위 폴더"
                disabled={!position}
                onclick={() => position--}
                ><ArrowLeft size={16} />{#if variant === 1}{path[position - 1] ??
                        '처음'}{/if}</button
            >{/if}
        {#if variant !== 1}{#each path.slice(0, position + 1) as folder, i (folder)}
                {#if i > 0}<small>/</small>{/if}
                {#if i === position}<strong>{folder}</strong>{:else}<button
                        onclick={() => (position = i)}
                        >{variant === 2 && i === 0 ? '…' : folder}</button
                    >{/if}
            {/each}{:else}<strong>{path[position]}</strong>{/if}
    </nav>
    {#if position < 2}<button class="outline-btn" onclick={() => position++}
            >{path[position + 1]} 열기</button
        >{:else if contextual}<p>시안 01.pdf · 최종본.pdf</p>{/if}
{:else if name === '문자 인덱스'}
    <div class={variant === 1 ? 'cluster' : 'stack'}>
        <div class="choices" class:vertical={variant === 1}>
            {#each ['ㄱ', 'ㄴ', 'ㄷ', 'ㅂ', 'ㅇ'] as letter, i (letter)}
                <button aria-pressed={selected === i} onclick={() => (selected = i)}
                    >{letter}</button
                >{/each}
        </div>
        <div>
            <strong>{people[selected]}</strong>{#if contextual}<p>
                    디자인 팀 · 내선 10{selected}
                </p>{/if}
        </div>
    </div>
{:else if name === '레코드 단계 탐색'}
    <Steps labels={steps} {variant} bind:index={selected} />
    <div class="spread">
        <strong>{steps[selected]} 단계</strong><button
            onclick={() => (selected = (selected + 1) % steps.length)}
            >{selected === 3 ? '처음으로' : '다음 단계'}</button
        >
    </div>
    {#if contextual}<p>
            주문 QL-372 · {['입금 확인', '포장 중', '배송 중', '수령 완료'][selected]}
        </p>{/if}
{:else}
    <div
        class="choices moving"
        class:scroll={name === '가로 스크롤 칩'}
        class:vertical={name === '섹션 탭' && variant === 2}
        class:tabs={variant === 0 && name === '섹션 탭'}
        class:joined={variant === 0 && name === '토글 버튼 그룹'}
    >
        <SelectionMarker
            value={labels[selected]}
            underline={(name === '섹션 탭' && variant === 0) || variant === 2}
        />
        {#each labels as label, i (label)}
            <button
                aria-label={label}
                aria-pressed={selected === i}
                onclick={(e) => {
                    selected = i;
                    if (name === '가로 스크롤 칩')
                        e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }}
            >
                {#if name === '세그먼트 컨트롤' && variant !== 0}{#if i === 0}<List
                            size={17}
                        />{:else}<Grid size={17} />{/if}{/if}
                {#if name !== '세그먼트 컨트롤' || variant !== 1}{label}{/if}
            </button>
        {/each}
    </div>
    {#if contextual}
        {#key selected}<div class="enter-content">
                {#if name === '세그먼트 컨트롤'}<div class="stack" class:grid-view={selected === 1}>
                        {#each path as file (file)}<div class="sheet">{file}</div>{/each}
                    </div>
                {:else if name === '섹션 탭'}<p>
                        {['댓글 5개 · 공감 12개', '댓글 5개', '공감 12개'][selected]}
                    </p>
                {:else}<div class="row">
                        {labels[selected]}<output
                            >{name === '토글 버튼 그룹'
                                ? [18, 120, 418][selected]
                                : [84, 16, 13, 9, 12, 14, 11, 9][selected]}건</output
                        >
                    </div>{/if}
            </div>{/key}
    {/if}
{/if}

<style>
    .choices.vertical {
        flex-direction: column;
        align-items: stretch;
    }
    .choices.tabs {
        border-bottom: 1px solid var(--line);
    }
    .choices.tabs button[aria-pressed='true'] {
        background: none;
        border-bottom: 2px solid var(--blue);
        border-radius: 0;
    }
    .choices.joined {
        gap: 0;
        padding: 3px;
        background: var(--surface-solid);
        border-radius: 12px;
    }
    .joined button {
        flex: 1;
    }
    .stack.grid-view {
        grid-template-columns: 1fr 1fr;
    }
</style>
