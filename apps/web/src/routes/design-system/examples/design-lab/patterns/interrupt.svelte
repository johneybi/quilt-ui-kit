<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import { onMount } from 'svelte';
    let active = $state(false),
        step = $state(0),
        text = $state(''),
        selected = $state(false),
        progress = $state(0),
        key = '';
    onMount(() => {
        if (name === '상태 복원') {
            key = 'quilt:pattern:' + crypto.randomUUID();
            return () => sessionStorage.removeItem(key);
        }
    });
    function restore() {
        selected = sessionStorage.getItem(key) === 'true';
        text = '복원 완료';
    }
    function cancel() {
        player.cancel();
        active = false;
        text = '취소됨';
    }
    export function run() {
        active = !active;
        switch (name) {
            case '연속 입력':
                step = (step + 1) % 3;
                break;
            case '취소와 롤백':
                if (!active) {
                    cancel();
                    return;
                }
                text = '저장 중';
                player.after(1700, () => {
                    text = '완료';
                    active = false;
                });
                break;
            case '다중 효과 충돌':
                selected = false;
                player.after(110, () => (selected = true));
                break;
            case '라우트 이탈':
                player.cancel();
                text = active ? '불러오는 중' : '다른 화면';
                if (active) player.after(1200, () => (text = '조회 완료'));
                break;
            case '긴 프레임 복구':
                progress = 0;
                player.tween((t) => {
                    if (t < 0.15 || t > 0.65) progress = t;
                });
                break;
            case '오류 도중 대체':
                text = '사진 로딩 중';
                player.after(620, () => (text = '사진 없음 · 기본 프로필'));
                break;
            case '상태 복원':
                sessionStorage.setItem(key, String(!selected));
                selected = false;
                text = '화면 다시 여는 중';
                player.after(320, restore);
                break;
        }
    }
</script>

<div class="stack paper">
    {#if name === '연속 입력'}
        <div
            class="change pill"
            style="width:33%"
            style:transform={'translateX(' + step * 100 + '%)'}
        >
            {step + 1}번
        </div>
        <button onclick={run}>다음 위치</button>
    {:else if name === '진행 중 반전'}
        <div class="change" style="display:grid" style:grid-template-rows={active ? '1fr' : '0fr'}>
            <div style="overflow:hidden;min-height:0">
                <div class="pill" style="padding:32px 8px">추가 정보</div>
            </div>
        </div>
        <button onclick={run}>{active ? '접기' : '펼치기'}</button>
    {:else if name === '다중 효과 충돌'}
        {#key active}<div class="enter">
                <button
                    class="change"
                    aria-pressed={selected}
                    onclick={() => (selected = !selected)}
                    >{selected ? '✓ 선택됨' : '선택 가능'}</button
                >
            </div>{/key}<button onclick={run}>다시 진입</button>
    {:else if name === '긴 프레임 복구'}
        <div class="track">
            <span class="fill" style:transition="none" style:width={progress * 100 + '%'}></span>
        </div>
        <button onclick={run}>중간 프레임 건너뛰기</button>
    {:else}
        {#if name === '상태 복원'}<span class="pill change" class:chosen={selected}
                >{selected ? '✓ 선택' : '미선택'}</span
            >{/if}
        {#key text}<p class="enter" role="status">{text || '준비'}</p>{/key}
        <button onclick={run}
            >{name === '라우트 이탈'
                ? active
                    ? '다른 화면으로'
                    : '화면 열기'
                : name === '취소와 롤백'
                  ? active
                      ? '저장 취소'
                      : '저장'
                  : name === '상태 복원'
                    ? '선택 전환 후 복원'
                    : '사진 요청'}</button
        >
    {/if}
</div>
