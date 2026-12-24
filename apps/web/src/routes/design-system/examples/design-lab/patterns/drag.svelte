<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import { flip } from 'svelte/animate';
    import { onDestroy } from 'svelte';
    let rows = $state(['기획', '디자인', '개발', '배포', '검토', '운영']),
        source = $state(-1),
        dest = $state(-1),
        dy = $state(0),
        size = $state(55),
        status = $state(''),
        list = $state<HTMLElement>(undefined!);
    let origin = 0,
        scroll = 0,
        auto = 0;
    const valid = $derived(dest >= 0 && !(name === '드롭 대상 강조' && dest === 2));
    function start(i: number, y: number) {
        player.cancel();
        player.cancel('motion');
        source = dest = i;
        origin = y;
        scroll = list.scrollTop;
        dy = 0;
        status = '이동 중';
    }
    function move(y: number) {
        dy = y - origin + list.scrollTop - scroll;
        dest = source + Math.round(dy / 48);
    }
    function drag(e: PointerEvent) {
        if (source < 0) return;
        const r = list.getBoundingClientRect();
        move(e.clientY);
        clearInterval(auto);
        if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
        ) {
            dest = -1;
            return;
        }
        if (
            name === '가장자리 자동 스크롤' &&
            (e.clientY > r.bottom - 24 || e.clientY < r.top + 24)
        ) {
            const delta = e.clientY > r.bottom - 24 ? 5 : -5;
            auto = window.setInterval(() => {
                list.scrollTop += delta;
                move(e.clientY);
            }, 24);
        }
    }
    onDestroy(() => clearInterval(auto));
    function finish(cancel = false) {
        clearInterval(auto);
        player.cancel();
        player.cancel('motion');
        if (source < 0) return;
        const [item] = rows.slice(source);
        if (cancel || !valid || dest >= rows.length) {
            status = '이동 취소';
        } else {
            rows.splice(source, 1);
            rows.splice(dest, 0, item);
            status = item + ' · ' + (dest + 1) + '번째';
        }
        source = dest = -1;
        dy = 0;
    }
    function moveBy(i: number, by: number) {
        start(i, 0);
        dest = i + by;
        finish();
    }
    export function run() {
        if (name === '크기 조절') {
            size = 85;
            return;
        }
        if (name === '키보드 이동') {
            moveBy(0, 1);
            return;
        }
        start(0, 0);
        move(name === '드롭 대상 강조' ? 96 : 48);
        if (name === '가장자리 자동 스크롤')
            player.tween((t) => {
                list.scrollTop = 96 * t;
                move(48);
            });
        player.after(900, () => finish(name === '이동 취소'));
    }
</script>

<div class="stack paper">
    {#if name === '크기 조절'}
        <div class="pill change" style:width={size + '%'} style="height:100px">위젯 · {size}%</div>
        <input type="range" min="30" max="100" bind:value={size} aria-label="위젯 너비" />
    {:else}
        <small>끌어서 이동 · ↑ ↓ · Esc 취소</small>
        <div class="scroll" bind:this={list}>
            {#each rows as row, i (row)}
                <div
                    animate:flip={player.timing()}
                    class:placeholder={i === source}
                    class:mark={dest === i && source !== i}
                    class:blocked={!valid && dest === i}
                >
                    <button
                        class="between"
                        class:dragging={source === i}
                        style:transform={source === i
                            ? 'translateY(' + dy + 'px) scale(1.03)'
                            : 'none'}
                        onpointerdown={(e) => {
                            if (e.button || !e.isPrimary) return;
                            e.currentTarget.setPointerCapture(e.pointerId);
                            e.currentTarget.focus();
                            start(i, e.clientY);
                        }}
                        onpointermove={drag}
                        onpointerup={() => finish()}
                        onpointercancel={() => finish(true)}
                        onkeydown={(e) => {
                            if (e.key === 'Escape') finish(true);
                            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                                e.preventDefault();
                                moveBy(i, e.key === 'ArrowDown' ? 1 : -1);
                            }
                        }}
                        onclick={(e) => {
                            if (!e.detail) moveBy(i, i === rows.length - 1 ? -1 : 1);
                        }}
                        >⠿ {row}
                        <small>{name === '드롭 대상 강조' && i === 2 ? '이동 불가' : i + 1}</small
                        ></button
                    >
                </div>
            {/each}
        </div>
        <div class="between">
            <small role="status">{status || '순서 변경 가능'}</small><button
                onclick={() => moveBy(0, 1)}>첫 항목 ↓</button
            >
        </div>
    {/if}
</div>

<style>
    .scroll > div {
        height: 48px;
    }
    .scroll button {
        width: 100%;
        touch-action: none;
        cursor: grab;
        position: relative;
    }
    .dragging {
        z-index: 2;
        pointer-events: none;
        box-shadow: 0 6px 20px #18335424;
        opacity: 0.85;
        transition: box-shadow var(--timing);
    }
    .placeholder {
        background: var(--line);
    }
    .mark {
        box-shadow: inset 0 -3px var(--blue);
    }
    .blocked {
        box-shadow: inset 0 -3px var(--alert);
    }
</style>
