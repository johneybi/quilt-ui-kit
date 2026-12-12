<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import Heart from '@lucide/svelte/icons/heart';
    let active = $state(false),
        count = $state(0),
        busy = $state(false),
        held = $state(false),
        x = $state(50),
        y = $state(50);

    function hold() {
        held = true;
        active = false;
        player.after(650, () => {
            if (held) active = true;
        });
    }
    function release() {
        held = false;
        player.cancel();
    }
    export function run() {
        if (name === '길게 누르기') {
            hold();
            player.after(720, release, 'release');
            return;
        }
        if (name === '실행 잠금') {
            if (busy) return;
            busy = true;
            player.after(1000, () => {
                busy = false;
                count++;
            });
            return;
        }
        if (name === '누름과 복원' || name === '포인터 접근') {
            held = true;
            player.after(380, () => (held = false));
        }
        active = !active;
        count++;
    }
</script>

<div class="stack paper">
    {#if name === '누름과 복원'}
        <button
            class="change primary press"
            class:held
            onpointerdown={() => (held = true)}
            onpointerleave={() => (held = false)}
            onpointercancel={() => (held = false)}
            onpointerup={() => (held = false)}
            onclick={() => count++}>추가하기</button
        ><small>추가한 항목 {count}개</small>
    {:else if name === '포인터 접근'}
        <button class="card" onclick={() => count++}
            ><span class="between change" class:held><b>이번 주 리포트</b>열기 ↗</span></button
        ><small>열람 {count}회</small>
    {:else if name === '키보드 초점'}
        <div class="row">
            {#each ['이전', '저장', '다음'] as label, i (label)}<button
                    class="change"
                    class:chosen={count === i}
                    onfocus={() => (count = i)}
                    onclick={() => (count = i)}>{label}</button
                >{/each}
        </div>
        <small>Tab으로 이동 · {count + 1} / 3</small>
    {:else if name === '터치 파동'}
        <button
            class="wave"
            onclick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                x = e.detail ? ((e.clientX - r.left) * 100) / r.width : 50;
                y = e.detail ? ((e.clientY - r.top) * 100) / r.height : 50;
                run();
            }}
            >{#key count}{#if count}<i style:left={x + '%'} style:top={y + '%'}></i>{/if}{/key}<b
                >여기를 탭하세요 · {count}</b
            ></button
        >
    {:else if name === '길게 누르기'}
        <button
            onpointerdown={hold}
            onpointerleave={release}
            onpointercancel={release}
            onpointerup={release}
            onkeydown={(e) => {
                if (!e.repeat && [' ', 'Enter'].includes(e.key)) hold();
            }}
            onkeyup={release}
            onblur={release}>길게 눌러 메뉴 열기</button
        >
        <div class="track">
            <span
                class="fill"
                style:width={held ? '100%' : '0%'}
                style:transition-duration={held ? '650ms' : 'var(--duration)'}
            ></span>
        </div>
        {#if active}<button class="enter" onclick={() => (active = false)}>바로가기 닫기</button
            >{/if}
    {:else if name === '비활성 전환'}
        <label><input type="checkbox" bind:checked={active} /> 이용 조건 확인</label><button
            disabled={!active}
            onclick={() => count++}
            class="primary change">제출 {count || ''}</button
        >
    {:else if name === '실행 잠금'}
        <button class="primary" disabled={busy} onclick={run}
            >{#key busy}<span class="enter" style="display:block"
                    >{busy ? '전송 중…' : count === 1 ? '다시 전송' : '전송'}</span
                >{/key}</button
        ><small role="status"
            >{busy
                ? '처리 중'
                : count === 1
                  ? '연결 실패'
                  : count
                    ? '전송 완료'
                    : '전송 대기'}</small
        >
    {:else}
        <button class="row" aria-pressed={active} onclick={run}
            >{#key active}<span class="pulse"
                    ><Heart size={21} fill={active ? 'currentColor' : 'none'} /></span
                >{/key}좋아요 {24 + Number(active)}</button
        >
    {/if}
</div>

<style>
    .press:active,
    .held,
    .card:hover span {
        transform: scale(var(--start-scale));
        background: var(--wash);
    }
    .card {
        padding: 0;
    }
    .card span {
        padding: 20px;
        border-radius: 10px;
    }
    .wave {
        position: relative;
        overflow: hidden;
        height: 90px;
    }
    .wave b {
        position: relative;
    }
    .wave i {
        position: absolute;
        translate: -50% -50%;
        width: 200%;
        aspect-ratio: 1;
        border-radius: 50%;
        background: var(--blue);
        opacity: 0;
        animation: ripple var(--timing) both;
        pointer-events: none;
    }
    @keyframes ripple {
        from {
            scale: 0;
            opacity: 0.4;
        }
        to {
            scale: 1;
            opacity: 0;
        }
    }
</style>
