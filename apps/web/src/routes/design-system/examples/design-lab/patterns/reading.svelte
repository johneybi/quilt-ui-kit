<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import { tick } from 'svelte';
    let list: HTMLElement,
        top = $state(0),
        count = $state(3),
        detail = $state(false),
        pending = $state(false),
        fresh = $state(false);
    const section = $derived(Math.min(count - 1, Math.floor((top + 8) / 158)));
    function scroll(to: number) {
        const from = top;
        player.tween((t) => {
            list.scrollTop = from + (to - from) * t;
            if (t === 1 && !to) list.focus({ preventScroll: true });
        });
    }
    async function toggle() {
        const last = list.scrollTop;
        detail = !detail;
        await tick();
        if (list) list.scrollTop = last;
    }
    export function run() {
        if (name === '읽던 위치 복원') {
            if (!top && !detail) list.scrollTop = 136;
            toggle();
            return;
        }
        if (name === '새 항목 유예') {
            if (pending) {
                fresh = true;
                pending = false;
                scroll(0);
            } else {
                list.scrollTop = 122;
                pending = true;
            }
            return;
        }
        if (name === '무한 스크롤') {
            count++;
            scroll(158 * (count - 1));
            return;
        }
        if (name === '맨 위로' && !top) {
            list.scrollTop = 280;
            player.after(320, () => scroll(0));
            return;
        }
        scroll(top > 200 ? 0 : 285);
    }
</script>

<div class="stack paper">
    {#if name === '헤더 축소'}<b class="change" style:font-size={top > 44 ? '14px' : '24px'}
            >팀 소식</b
        >
    {:else if name === '목차 추적' || name === '앵커 이동'}<div class="row">
            {#each [0, 1, 2] as i (i)}<button
                    class="change"
                    aria-pressed={section === i}
                    onclick={() => scroll(i * 158)}>{i + 1}장</button
                >{/each}
        </div>{/if}
    <div
        class="scroll"
        bind:this={list}
        role="region"
        aria-label="글 목록"
        tabindex="-1"
        onpointerdown={() => player.cancel('motion')}
        onwheel={() => player.cancel('motion')}
        onscroll={(e) => {
            const viewport = e.currentTarget;
            top = viewport.scrollTop;
            if (
                name === '무한 스크롤' &&
                count < 6 &&
                top + viewport.clientHeight >= viewport.scrollHeight - 4
            )
                count++;
        }}
        hidden={detail}
    >
        {#if fresh}<p class="enter pill">새 글 · 업데이트</p>{/if}
        {#each Array.from({ length: count }, (_, i) => i + 1) as id (id)}
            <section>
                <b class:sticky={name === '고정 섹션'}>제 {id}장</b>
                {#each ['팀 소식', '이번 주 작업', '다음 일정'] as row (row)}<div class="line">
                        {id} · {row}
                    </div>{/each}
            </section>
        {/each}
    </div>
    {#if detail}<div class="enter big">글 상세</div>{/if}
    <button class:pulse={pending} onclick={run}
        >{pending
            ? '새 글 보기'
            : detail
              ? '읽던 곳으로'
              : name === '읽던 위치 복원'
                ? '상세 열기'
                : name === '무한 스크롤'
                  ? '더 보기'
                  : name === '새 항목 유예'
                    ? '새 글 수신'
                    : name === '맨 위로'
                      ? '맨 위로 ↑'
                      : '위치 이동'}</button
    >
</div>

<style>
    .scroll {
        height: 158px;
    }
    section {
        height: 158px;
    }
    section b {
        display: block;
        background: var(--paper);
        padding: 4px;
        color: var(--ink-blue);
    }
    .sticky {
        position: sticky;
        top: 0;
    }
</style>
