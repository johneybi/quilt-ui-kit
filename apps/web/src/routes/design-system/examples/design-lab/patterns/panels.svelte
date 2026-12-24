<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    let grid = $state<HTMLElement>();
    let open = $state(false),
        size = $state(34);
    export function run() {
        if (grid) player.reflow(grid);
        open = !open;
        size = open ? 62 : 34;
    }
</script>

<div class="stack paper">
    {#if name === '사이드바 전환' || name === '분할 패널'}
        <div
            class="panes change"
            style:grid-template-columns={(name === '분할 패널'
                ? size + '%'
                : open
                  ? '112px'
                  : '44px') + ' 1fr'}
        >
            <div class="stack">
                {#each ['홈', '메시지', '설정'] as row, i (row)}<div class="line">
                        {['⌂', '✉', '⚙'][i]}
                        {open || name === '분할 패널' ? row : ''}
                    </div>{/each}
            </div>
            <div class="stack">
                <b>작업 공간</b><span class="skeleton"></span><span class="skeleton"></span>
            </div>
        </div>
        {#if name === '분할 패널'}<input
                type="range"
                min="20"
                max="74"
                aria-label="왼쪽 패널 너비"
                bind:value={size}
            />{:else}<button onclick={run}>{open ? '메뉴 접기' : '메뉴 펼치기'}</button>{/if}
    {:else if name === '그리드 재배치'}
        <button onclick={run}>{open ? '2열' : '3열'} 보기</button>
        <div
            bind:this={grid}
            class="grid"
            style:grid-template-columns={'repeat(' + (open ? 3 : 2) + ',1fr)'}
        >
            {#each ['기획', '개발', '검토', '디자인', '배포', '분석'] as item (item)}<div
                    class="pill"
                >
                    {item}
                </div>{/each}
        </div>
    {:else if name === '고정 영역 등장' || name === '스크롤 안정성'}
        <button onclick={run}>{name === '고정 영역 등장' ? '선택 전환' : '결과 길이 전환'}</button>
        <div class="scroll">
            {#each [1, 2, 3, 4, 5, 6, 7, 8].slice(0, open || name === '고정 영역 등장' ? 8 : 2) as n (n)}<div
                    class="line enter"
                >
                    프로젝트 {n}
                </div>{/each}
        </div>
        {#if open && name === '고정 영역 등장'}<button class="primary enter" onclick={run}
                >선택 완료</button
            >{/if}
    {:else}
        <button class="between" aria-expanded={open} onclick={run}
            >{name === '아코디언'
                ? '배송은 얼마나 걸리나요?'
                : name === '카드 확장'
                  ? '전체 일정'
                  : '이번 달 지출 · 38,000원'}<span
                class="change"
                style:transform={open ? 'rotate(180deg)' : 'none'}>⌄</span
            ></button
        >
        <div class="change grid" style:grid-template-rows={open ? '1fr' : '0fr'} inert={!open}>
            <div style="overflow:hidden;min-height:0">
                {#each name === '아코디언' ? ['평일 기준 2~3일이 걸려요.'] : name === '카드 확장' ? ['09:00 회의', '11:30 리뷰', '14:30 배포'] : ['식비 24,000원', '교통비 14,000원'] as label, i (label)}
                    <div class="line">
                        {#if open}<span class="enter" style="display:block" style:--order={i}
                                >{label}</span
                            >{:else}{label}{/if}
                    </div>{/each}
            </div>
        </div>
        <small>{open ? '상세 보기 중' : '요약'}</small>
    {/if}
</div>

<style>
    .panes,
    .grid {
        display: grid;
        gap: 8px;
    }
    .panes > div:first-child {
        white-space: nowrap;
        overflow: hidden;
        border-right: 1px solid var(--line);
    }
</style>
