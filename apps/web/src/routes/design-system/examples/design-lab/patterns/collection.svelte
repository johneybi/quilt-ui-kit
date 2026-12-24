<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import { flip } from 'svelte/animate';
    let rows = $state([1, 2, 3, 4]),
        selected = $state([2, 3]),
        changed = $state(false),
        start = $state(0),
        serial = $state(4);
    let viewport = $state<HTMLElement>(undefined!);
    let board = $state<HTMLElement>();
    const amounts = [0, 320, 120, 410, 250];
    function select(id: number) {
        selected = selected.includes(id) ? selected.filter((n) => n !== id) : [...selected, id];
    }
    export function run() {
        if (board && name === '표와 보드 전환') player.reflow(board);
        changed = !changed;
        switch (name) {
            case '행 삽입':
                rows.unshift(++serial);
                break;
            case '삭제와 빈자리':
                if (rows.length) rows.shift();
                else rows = [1, 2, 3, 4];
                break;
            case '정렬 재배치':
                rows.sort((a, b) => (changed ? amounts[b] - amounts[a] : a - b));
                break;
            case '필터 재구성':
                rows = changed ? [2, 4] : [1, 2, 3, 4];
                break;
            case '가상 목록': {
                const from = viewport.scrollTop;
                player.tween((t) => (viewport.scrollTop = from + 420 * t));
                break;
            }
            case '묶음 처리':
                rows = rows.filter((n) => !selected.includes(n) || n === 3);
                selected = selected.filter((n) => n === 3);
                break;
        }
    }
</script>

<div class="stack paper">
    <button onclick={run}
        >{name === '행 삽입'
            ? '새 작업 추가'
            : name === '정렬 재배치'
              ? changed
                  ? '번호순'
                  : '금액순'
              : name === '필터 재구성'
                ? changed
                    ? '전체 표시'
                    : '250원 이하'
                : name === '묶음 처리'
                  ? '선택 삭제'
                  : name === '삭제와 빈자리'
                    ? rows.length
                        ? '첫 행 삭제'
                        : '목록 복원'
                    : name === '표와 보드 전환'
                      ? changed
                          ? '표 보기'
                          : '보드 보기'
                      : name === '가상 목록'
                        ? '다음 구간'
                        : '다시 표시'}</button
    >
    {#if name === '가상 목록'}
        <div
            bind:this={viewport}
            class="scroll"
            onwheel={() => player.cancel('motion')}
            onscroll={(e) => (start = Math.floor(e.currentTarget.scrollTop / 42))}
        >
            <div style="height:4200px" style:padding-top={start * 42 + 'px'}>
                {#each Array.from({ length: Math.min(6, 100 - start) }, (_, i) => start + i) as n (n)}<div
                        style="height:42px"
                        class="line"
                    >
                        작업 {n + 1}
                    </div>{/each}
            </div>
        </div>
    {:else}
        {#key name === '목록 등장 순서' && changed}
            <div
                class="stack"
                bind:this={board}
                style:grid-template-columns={name === '표와 보드 전환' && changed
                    ? 'repeat(2,1fr)'
                    : '1fr'}
            >
                {#each rows as id, i (id)}
                    <div animate:flip={player.timing()}>
                        <button
                            style="width:100%"
                            style:--order={i}
                            class="between"
                            class:enter={name === '목록 등장 순서' ||
                                id > 4 ||
                                name === '필터 재구성'}
                            aria-pressed={selected.includes(id)}
                            onclick={() => select(id)}
                            >작업 {id} <small>{amounts[id] || 100}원</small></button
                        >
                    </div>
                {:else}<small>모두 삭제했어요</small>{/each}
            </div>
        {/key}
        {#if name === '묶음 처리' && changed && selected.includes(3)}<small class="error enter"
                >작업 3 · 편집 권한 없음</small
            >{/if}
    {/if}
</div>
