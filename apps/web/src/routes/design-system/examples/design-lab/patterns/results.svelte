<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    let value = $state('팀 문서'),
        message = $state(''),
        count = $state(0),
        errors = $state(0),
        pending = $state(false);
    function expire() {
        player.after(4500, () => (message = '삭제 완료'));
    }
    export function run() {
        count++;
        switch (name) {
            case '실행 취소':
                message = '삭제함';
                expire();
                break;
            case '낙관적 갱신 복구':
                pending = true;
                message = '임시 반영';
                player.after(1050, () => {
                    pending = false;
                    message = '저장 거절 · 권한을 확인하세요';
                });
                break;
            case '오류에서 회복':
                message = '다시 불러오는 중';
                player.after(800, () => (message = '새 소식 3건'));
                break;
            case '알림 대기열':
                message = '저장';
                break;
            case '빈 상태 교체':
                message = message ? '' : '모든 작업을 완료했어요';
                break;
            case '상태 전달':
                message = count + '개 처리 완료';
                break;
            default:
                message = '변경사항을 저장했어요';
                if (name === '토스트 진입') player.after(2500, () => (message = ''));
        }
    }
</script>

<div class="stack paper">
    {#if name === '실행 취소'}
        {#if !message}<button onclick={run}>팀 문서 삭제</button>
        {:else if message === '삭제함'}<div
                class="toast between enter"
                role="group"
                aria-label="삭제 결과"
                onpointerenter={() => player.cancel()}
                onpointerleave={expire}
                onfocusin={() => player.cancel()}
                onfocusout={expire}
            >
                삭제했어요<button
                    class="accent"
                    onclick={() => {
                        player.cancel();
                        message = '';
                    }}>실행 취소</button
                >
            </div>
        {:else}<small>{message}</small>{/if}
    {:else if name === '알림 대기열'}
        <div class="row">
            <button onclick={run}>저장</button><button onclick={() => errors++}>오류 추가</button>
        </div>
        {#if errors}<button class="error enter" onclick={() => (errors = 0)}
                >실패 {errors}건 · 확인</button
            >{/if}{#key count}{#if count}<p class="toast enter">저장 {count}건</p>{/if}{/key}
    {:else}
        {#if ['저장 완료', '낙관적 갱신 복구', '오류에서 회복'].includes(name)}<input
                aria-label="문서명"
                bind:value
                oninput={() => {
                    if (!pending) message = '';
                }}
            />{/if}
        {#if name === '낙관적 갱신 복구'}<b class="change" class:chosen={pending}
                >{pending ? value : '팀 문서'}</b
            >{/if}
        {#if name === '오류에서 회복' && !message}<p class="error">불러오기 실패</p>{/if}
        <button onclick={run} disabled={pending}
            >{name === '오류에서 회복'
                ? '다시 시도'
                : name === '빈 상태 교체'
                  ? message
                      ? '새 작업'
                      : '마지막 작업 완료'
                  : '저장'}</button
        >
        <div role="status">
            {#key message + count}{#if message}<p
                        class="enter"
                        class:toast={name === '토스트 진입'}
                    >
                        {message}
                    </p>{/if}{/key}
        </div>
    {/if}
</div>
