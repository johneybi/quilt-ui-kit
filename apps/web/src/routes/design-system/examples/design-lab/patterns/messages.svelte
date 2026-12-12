<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import { tick } from 'svelte';
    let count = $state(0),
        active = $state(false),
        text = $state(''),
        status = $state(''),
        mine = $state(false),
        items = $state(['안녕하세요', '오늘 리뷰 가능할까요?', '네, 오후에 봬요.']),
        list = $state<HTMLElement>(undefined!),
        previous = 0;
    async function send() {
        const follow = list.scrollHeight - list.clientHeight - list.scrollTop < 10;
        items.push(text || '새 메시지 ' + ++count);
        text = '';
        await tick();
        if (follow && list) list.scrollTop = list.scrollHeight;
    }
    function read() {
        if (!list) return;
        player.cancel('read');
        if (list.scrollTop + list.clientHeight >= list.scrollHeight - 5)
            player.after(850, () => (active = true), 'read');
    }
    export function run() {
        switch (name) {
            case '말풍선 삽입':
                send();
                return;
            case '전송 상태':
                status = '보내는 중';
                player.after(550, () => (status = '전송됨'));
                player.after(1450, () => (status = '읽음'), 'seen');
                return;
            case '입력 중 표시':
                active = true;
                player.after(2500, () => (active = false));
                return;
            case '답장 맥락': {
                const start = list.scrollTop;
                if (!active) previous = start || list.scrollHeight - list.clientHeight;
                const to = active ? previous : 0;
                active = !active;
                player.tween((t) => (list.scrollTop = start + (to - start) * t));
                return;
            }
            case '읽지 않은 경계':
                player.tween((t) => (list.scrollTop = t * (list.scrollHeight - list.clientHeight)));
                return;
            case '이모지 반응':
                mine = !mine;
                return;
            default:
                active = !active;
        }
    }
</script>

<div class="paper stack">
    {#if name === '말풍선 삽입' || name === '답장 맥락' || name === '읽지 않은 경계'}
        <div
            class="scroll stack"
            bind:this={list}
            onscroll={() => {
                if (name === '읽지 않은 경계') read();
            }}
        >
            {#each name === '말풍선 삽입' ? items : [...items, '자료 공유했어요', '확인했어요', '감사합니다'] as msg, i (i)}
                {#if name === '읽지 않은 경계' && !active && i === 3}<small class="accent"
                        >여기부터 안 읽은 메시지</small
                    >{/if}
                <div
                    class="bubble enter"
                    class:mine={i % 2 === 1}
                    class:chosen={name === '답장 맥락' && active && !i}
                >
                    {msg}
                </div>{/each}
        </div>
        {#if name === '말풍선 삽입'}<form
                class="stack"
                onsubmit={(e) => {
                    e.preventDefault();
                    run();
                }}
            >
                <input aria-label="메시지" bind:value={text} placeholder="메시지 입력" /><button
                    >보내기</button
                >
            </form>
        {:else}<button onclick={run}
                >{name === '답장 맥락'
                    ? active
                        ? '대화로 돌아가기'
                        : '원문으로 이동'
                    : active
                      ? '읽음'
                      : '끝까지 읽기'}</button
            >{/if}
    {:else if name === '공동 편집 커서'}
        <div class="cursor change" style:transform={'translateX(' + (active ? 58 : 4) + '%)'}>
            민지
        </div>
        <input aria-label="공동 문서" bind:value={text} placeholder="내용을 입력하세요" /><button
            onclick={run}>참여자 이동</button
        >
    {:else if name === '댓글 접기'}<p>삭제된 댓글입니다.</p>
        <button onclick={run}>{active ? '답글 접기' : '답글 2개 보기'}</button>{#if active}<div
                class="stack enter"
            >
                ↳ 확인했어요<br />↳ 감사합니다
            </div>{/if}
    {:else}
        <p class="bubble">내일 오전에 만나요.</p>
        {#if name === '이모지 반응'}<div class="row">
                <button aria-pressed={mine} onclick={run}
                    >{#key count + Number(mine)}<span class="pulse" style="display:inline-block"
                            >♥ {2 + count + Number(mine)}</span
                        >{/key}
                    {mine ? '나' : ''}</button
                ><button onclick={() => count++}>상대 반응 추가</button>
            </div>
        {:else if name === '입력 중 표시'}{#if active}<span class="enter">민지님이 입력 중…</span
                >{/if}<button onclick={run}>입력 신호</button>
        {:else}{#key status}<small class="enter">{status || '대기'}</small>{/key}<button
                disabled={!!status && status !== '읽음'}
                onclick={run}>전송</button
            >{/if}
    {/if}
</div>

<style>
    .bubble {
        justify-self: start;
        border-radius: 12px;
        padding: 9px 12px;
        background: var(--chrome-soft);
    }
    .mine {
        justify-self: end;
        background: var(--wash);
    }
    .cursor {
        width: 36%;
        border-left: 2px solid var(--blue);
        color: var(--ink-blue);
        padding-left: 6px;
    }
</style>
