<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import { SvelteMap } from 'svelte/reactivity';
    import photo from '$lib/assets/operator.jpg';
    let pos = $state(0),
        zoom = $state(1),
        origin = $state('50% 50%'),
        index = $state(0),
        busy = $state(false),
        dragging = $state(false),
        message = $state('');
    let start = 0,
        base = 0,
        last = 0,
        time = 0,
        velocity = 0,
        pinch = 0,
        lastTap = 0,
        moved = false;
    const points = new SvelteMap<number, PointerEvent>();
    const vertical = $derived(name === '당겨서 갱신' || name === '관성 스크롤');
    const image = $derived(name === '두 번 탭' || name === '핀치 확대');
    function snap(target: number) {
        const from = pos;
        player.tween((t) => (pos = from + (target - from) * t));
    }
    function settle() {
        if (name === '당겨서 갱신' && pos > 50 && !busy) {
            busy = true;
            snap(40);
            player.after(1000, () => {
                busy = false;
                index++;
                snap(0);
            });
            return;
        }
        if (name === '관성 스크롤') {
            snap(Math.max(-210, Math.min(0, pos + velocity * 190)));
            return;
        }
        if (name === '스와이프 명령') {
            snap(pos < -45 ? -110 : 0);
            return;
        }
        if (name === '뒤로 밀기') {
            if (pos > 75) index = 1;
            snap(0);
            return;
        }
        if (name === '스냅 정렬' && Math.abs(pos) > 35) index = (index + (pos < 0 ? 1 : 2)) % 3;
        snap(0);
    }
    function span() {
        const [a, b] = [...points.values()];
        return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    }
    function down(e: PointerEvent) {
        if (busy) return;
        const el = e.currentTarget as HTMLElement;
        el.setPointerCapture(e.pointerId);
        player.cancel('motion');
        if (!busy) player.cancel();
        points.set(e.pointerId, e);
        dragging = true;
        moved = false;
        if (image) {
            const rect = el.getBoundingClientRect(),
                other = [...points.values()][0];
            origin =
                (e.clientX + other.clientX) / 2 -
                rect.left +
                'px ' +
                ((e.clientY + other.clientY) / 2 - rect.top) +
                'px';
            if (points.size === 2) {
                pinch = span();
                base = zoom;
                moved = true;
            }
            return;
        }
        start = last = vertical ? e.clientY : e.clientX;
        base = pos;
        time = e.timeStamp;
        velocity = 0;
    }
    function move(e: PointerEvent) {
        if (!points.has(e.pointerId)) return;
        points.set(e.pointerId, e);
        if (image) {
            if (points.size === 2 && pinch)
                zoom = Math.max(1, Math.min(4, (base * span()) / pinch));
            return;
        }
        const at = vertical ? e.clientY : e.clientX;
        velocity = (at - last) / Math.max(1, e.timeStamp - time);
        last = at;
        time = e.timeStamp;
        const delta = at - start;
        pos =
            name === '탄성 경계'
                ? Math.sign(delta) * Math.sqrt(Math.abs(delta)) * 4
                : Math.max(-210, Math.min(180, base + delta));
    }
    function up(e: PointerEvent) {
        if (!points.delete(e.pointerId) || points.size) return;
        dragging = false;
        if (e.type === 'pointercancel') {
            if (!image) snap(base);
            return;
        }
        if (!image) {
            settle();
            return;
        }
        if (!moved && lastTap && e.timeStamp - lastTap < 350) {
            zoom = zoom === 1 ? 2 : 1;
            lastTap = 0;
        } else lastTap = moved ? 0 : e.timeStamp;
    }
    export function run() {
        if (busy) return;
        if (image) {
            zoom = zoom === 1 ? 2 : 1;
            return;
        }
        if (name === '뒤로 밀기' && index) {
            index = 0;
            return;
        }
        velocity = -0.8;
        pos = name === '당겨서 갱신' ? 68 : name === '뒤로 밀기' || name === '탄성 경계' ? 94 : -70;
        player.after(250, settle);
    }
</script>

<div class="stack paper">
    <div
        class="window"
        role="group"
        aria-label={name}
        style:touch-action={vertical || image ? 'none' : 'pan-y'}
        onpointerdown={down}
        onpointermove={move}
        onpointerup={up}
        onpointercancel={up}
    >
        {#if image}<img
                src={photo}
                draggable="false"
                alt="확대 연습"
                class:change={!dragging}
                style:transform-origin={origin}
                style:transform={'scale(' + zoom + ')'}
            />
        {:else}
            <div class="back">
                {name === '스와이프 명령'
                    ? '보관 · 삭제'
                    : name === '당겨서 갱신'
                      ? busy
                          ? '갱신 중…'
                          : pos > 50
                            ? '놓아 갱신'
                            : '당겨서 갱신'
                      : '목록'}
            </div>
            <div
                class="front"
                style:transform={(vertical ? 'translateY(' : 'translateX(') + pos + 'px)'}
            >
                {#if name === '관성 스크롤'}{#each [1, 2, 3, 4, 5, 6, 7, 8, 9] as n (n)}<p
                            class="line"
                        >
                            앨범 {n}
                        </p>{/each}
                {:else}{#key index}<b class="slide"
                            >{name === '뒤로 밀기'
                                ? index
                                    ? '목록'
                                    : '상세 화면'
                                : name === '스냅 정렬'
                                  ? ['서울', '부산', '제주'][index]
                                  : name === '당겨서 갱신'
                                    ? '최신 소식 ' + index
                                    : name === '탄성 경계'
                                      ? '마지막 페이지'
                                      : message || '받은 메시지'}</b
                        >{/key}{/if}
            </div>{/if}
    </div>
    {#if name === '스와이프 명령' && pos < -45}<div class="row">
            {#each ['보관', '삭제'] as label (label)}<button
                    onclick={() => {
                        message = label + ' 완료';
                        snap(0);
                    }}>{label}</button
                >{/each}
        </div>{/if}
    <button onclick={run} disabled={busy}
        >{image
            ? '배율 전환 · ' + zoom.toFixed(1) + '×'
            : name === '스냅 정렬'
              ? '다음 · ' + (index + 1) + ' / 3'
              : name + ' 재생'}</button
    >
</div>

<style>
    .window {
        position: relative;
        border-radius: 12px;
        height: 168px;
        overflow: hidden;
        user-select: none;
        cursor: grab;
        background: var(--wash);
    }
    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    .back {
        position: absolute;
        inset: 10px;
        text-align: right;
    }
    .front {
        position: relative;
        display: grid;
        place-items: center;
        min-height: 100%;
        background: var(--paper);
        border: 1px solid var(--line);
        border-radius: 12px;
    }
    .front p {
        width: 100%;
        padding-left: 14px;
    }
</style>
