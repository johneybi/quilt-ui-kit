<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import { tick } from 'svelte';
    let active = $state(false),
        index = $state(0),
        count = $state(0),
        status = $state(''),
        removed = $state(false);
    let buttons: HTMLButtonElement[] = [];
    const labels = ['새 소식', '가이드', '업데이트'];
    function rotate() {
        if (!active) return;
        index = (index + 1) % 3;
        player.after(2000, rotate);
    }
    function key(e: KeyboardEvent) {
        const move: Record<string, number> = {
            ArrowRight: (index + 1) % 3,
            ArrowLeft: (index + 2) % 3,
            Home: 0,
            End: 2
        };
        if (e.key in move) {
            e.preventDefault();
            index = move[e.key];
            buttons[index].focus();
        }
    }
    async function remove() {
        removed = true;
        active = false;
        await tick();
        buttons[1].focus();
    }
    export function run() {
        switch (name) {
            case '자동 재생 정지':
                active = !active;
                rotate();
                break;
            case '반복 강조 제한':
                count = 1;
                player.after(850, () => (count = 2));
                break;
            case '보조 기술 안내':
                count = 0;
                status = '';
                player.tween((t) => {
                    count = Math.round(100 * t);
                    if (t === 1) status = '작업 완료';
                });
                break;
            case '키보드 탐색':
            case '대체 입력':
                index = (index + 1) % 3;
                break;
            case '동작 감소':
                index = 1 - index;
                break;
            default:
                active = !active;
        }
    }
</script>

<div class="stack paper">
    {#if name === '동작 감소'}
        <div
            class="change pill"
            class:instant={active}
            style:transform={'translateX(' + index * 90 + '%)'}
            style="width:50%"
        >
            선택 항목
        </div>
        <label><input type="checkbox" bind:checked={active} /> 동작 감소</label><button
            onclick={run}>이동</button
        >
    {:else if name === '키보드 탐색'}
        <div class="row">
            {#each labels as label, i (label)}<button
                    class="change"
                    bind:this={buttons[i]}
                    onkeydown={key}
                    tabindex={index === i ? 0 : -1}
                    aria-pressed={index === i}
                    onclick={() => (index = i)}>{label}</button
                >{/each}
        </div>
        <small>← → · Home · End</small>
    {:else if name === '자동 재생 정지' || name === '대체 입력'}
        {#key index}<b class="slide big">{labels[index]}</b>{/key}
        <div class="row">
            <button onclick={() => (index = (index + 2) % 3)}>이전</button><button
                onclick={() => (index = (index + 1) % 3)}>다음</button
            >{#if name === '자동 재생 정지'}<button onclick={run}
                    >{active ? '일시 정지' : '자동 재생'}</button
                >{/if}
        </div>
    {:else if name === '반복 강조 제한'}
        {#key count}<b class:pulse={!!count}>{count ? '● 새 알림' : '알림 없음'}</b>{/key}<button
            onclick={run}>알림 수신</button
        >
    {:else if name === '보조 기술 안내'}
        <div class="track">
            <span class="fill" style:transition="none" style:width={count + '%'}></span>
        </div>
        <span role="status">{status}</span><button onclick={run}>처리 시작</button>
    {:else if name === '확대와 큰 글자'}
        <p class="change" style:font-size={active ? '25px' : '14px'}>
            글자 크기를 변경해도 모든 내용을 읽을 수 있어요.
        </p>
        <button onclick={run}>글자 크기 전환</button>
    {:else}
        {#if !removed}<button bind:this={buttons[0]} onclick={run}>문서 1 삭제</button>{/if}
        {#if active}<div class="enter row">
                <button onclick={remove}>삭제 확인</button><button
                    onclick={() => {
                        active = false;
                        buttons[0].focus();
                    }}>취소</button
                >
            </div>{/if}
        <button bind:this={buttons[1]} onclick={() => (removed = false)}>문서 2 · 목록 복원</button>
    {/if}
</div>

<style>
    .instant {
        transition: none;
    }
</style>
