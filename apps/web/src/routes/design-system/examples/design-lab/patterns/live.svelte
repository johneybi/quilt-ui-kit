<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import { flip } from 'svelte/animate';
    let count = $state(0),
        rows = $state(['서울', '부산', '제주']),
        paused = $state(false),
        queued = false,
        selected = $state(''),
        events = $state([1, 2, 3, 4]),
        list = $state<HTMLElement>(undefined!),
        urgent = $state(false);
    function reorder() {
        if (paused) {
            queued = true;
            return;
        }
        queued = false;
        rows = [rows[2], rows[0], rows[1]];
    }
    export function run() {
        count++;
        if (name === '실시간 순위 이동') reorder();
        if (name === '긴급 알림') urgent = true;
        if (name === '라이브 타임라인') {
            const follow = list.scrollHeight - list.clientHeight - list.scrollTop < 6;
            events.push(events.length + 1);
            if (follow) player.after(20, () => (list.scrollTop = list.scrollHeight));
        }
    }
</script>

<div class="paper stack">
    {#if name === '실시간 순위 이동'}
        <div
            role="group"
            aria-label="현재 순위"
            onpointerenter={() => (paused = true)}
            onpointerleave={() => {
                paused = false;
                if (queued) reorder();
            }}
        >
            {#each rows as row, i (row)}<div animate:flip={player.timing()}>
                    <button
                        class="between"
                        style="width:100%"
                        aria-pressed={selected === row}
                        onclick={() => (selected = row)}
                        >{i + 1} · {row}<small>{102 - i * 14 + count}명</small></button
                    >
                </div>{/each}
        </div>
    {:else if name === '라이브 타임라인'}<div class="scroll" bind:this={list}>
            {#each events as n (n)}<div class="line enter">
                    10:{String(n).padStart(2, '0')} · 배포 기록
                </div>{/each}
        </div>
    {:else if name === '긴급 알림'}<small>일반 · 업데이트 2건</small>{#if urgent}<button
                class="enter error"
                onclick={() => (urgent = false)}>긴급 · 연결 끊김 · 확인</button
            >{/if}
    {:else if name === '경계값 도달'}<b>남은 재고 {Math.max(0, 4 - count)}개</b>
        <div class="track">
            <span class="fill" style:width={Math.max(0, 4 - count) * 25 + '%'}></span>
        </div>
        {#if count >= 2}<b class="error enter">재고 부족</b>{/if}<button onclick={() => (count = 0)}
            >재입고</button
        >
    {:else if name === '신규 알림 개수'}<button onclick={() => (count = 0)}
            >알림 읽기 {#key count}<span class="pill pulse" style="display:inline-block"
                    >{count}</span
                >{/key}</button
        >
    {:else if name === '실시간 값 강조'}{#key count}<b
                class="big pulse"
                class:accent={count % 2}
                class:error={count && !(count % 2)}
                >{count % 2 ? '↑' : '↓'}
                {(17200 + count * 10 + (count % 2) * 40).toLocaleString('ko-KR')}원</b
            >{/key}
    {:else}<div class="row">
            <i class="change" class:online={count % 2 === 1}></i>{#key count}<b class="enter"
                    >{name === '상태 점과 강조'
                        ? count % 2
                            ? '접속 중'
                            : '자리 비움'
                        : count % 2
                          ? '재연결 중 · 마지막 값 12건'
                          : '연결됨 · 최신 13건'}</b
                >{/key}
        </div>{/if}
    <button onclick={run}>새 이벤트</button>
</div>

<style>
    .row i {
        background: var(--line);
        border-radius: 50%;
        width: 12px;
        height: 12px;
    }
    .row .online {
        background: #1eb58a;
    }
</style>
