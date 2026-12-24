<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    let running = $state(false),
        parts = $state<string[]>([]),
        ready = $state(false),
        text = $state(''),
        approved = $state(false),
        version = $state(0);
    const words = [
        '요청을',
        '확인했어요.',
        '먼저',
        '모션',
        '후보를',
        '비교하고',
        '결과를',
        '기록할게요.'
    ];
    function stream() {
        if (!running) return;
        parts.push(words[parts.length]);
        if (parts.length === words.length) {
            running = false;
            ready = true;
        } else player.after(320, stream);
    }
    function stop() {
        player.cancel();
        running = false;
    }
    export function run() {
        if (running) {
            stop();
            return;
        }
        if (name === '재생성 비교') {
            version = 1 - version;
            return;
        }
        ready = false;
        running = true;
        parts = [];
        approved = false;
        if (name === '텍스트 스트리밍' || name === '부분 결과 중단') {
            player.after(180, stream);
            return;
        }
        if (name === '도구 실행') {
            player.after(480, () => parts.push('검색'), 'first');
            player.after(900, () => parts.push('분석'), 'second');
        }
        player.after(1400, () => {
            running = false;
            ready = true;
            parts.push('요약');
        });
    }
</script>

<div class="stack paper">
    <div class="between">
        <b>Quilt AI</b><small role="status"
            >{running ? '생성 중' : ready ? '완료' : parts.length ? '중단됨' : '대기'}</small
        >
    </div>
    {#if name === '재생성 비교'}
        <div class="row">
            {#each [0, 1] as n (n)}<button
                    aria-pressed={version === n}
                    onclick={() => (version = n)}>답변 {n + 1}</button
                >{/each}
        </div>
        {#key version}<p class="slide">
                {version
                    ? '탭을 바꿀 때 선택 표시를 먼저 이동해요.'
                    : '선택한 탭을 밑줄로 표시해요.'}
            </p>{/key}
    {:else if name === '텍스트 스트리밍' || name === '부분 결과 중단'}
        <p style="min-height:70px">
            {#each parts as word, i (i)}<span
                    class="enter"
                    style="display:inline-block;margin-right:4px">{word}</span
                >{/each}
        </p>
    {:else if name === '도구 실행'}
        {#each ['검색', '분석', '요약'] as tool (tool)}<div class="between">
                {tool}{#key parts.includes(tool)}<span class="pill enter"
                        >{parts.includes(tool) ? '✓ 완료' : running ? '진행 중' : '대기'}</span
                    >{/key}
            </div>{/each}
    {:else if name === '생성 UI 교체'}
        <input aria-label="작업명" placeholder="작업명 입력" bind:value={text} />{#if ready}<button
                class="enter"
                onclick={() => (approved = true)}
                >{approved ? '추가됨' : (text || '작업') + ' 추가'}</button
            >{:else}<div class="skeleton" style="height:38px"></div>{/if}
    {:else if name === '블록 확정'}
        {#if ready}<table class="enter">
                <tbody
                    ><tr><th>토큰</th><th>단위</th></tr><tr><td>duration</td><td>ms</td></tr></tbody
                >
            </table>{:else if running}<code class="enter"
                >| 토큰 | 단위 |<br />| duration | ms |</code
            >{/if}
    {:else if name === '승인 대기'}
        {#if ready}<p class="enter">
                {approved ? '일정 추가 완료' : '일정에 리뷰를 추가할까요?'}
            </p>{/if}<button disabled={!ready || approved} onclick={() => (approved = true)}
            >승인</button
        >
    {:else if running}<p class="enter">요청 접수 · 응답을 기다려요</p>{:else if ready}<p
            class="enter"
        >
            세 가지 모션을 찾았어요.
        </p>{:else}<p>모션 후보를 정리해 줘</p>{/if}
    <button class="primary" disabled={running && name === '도구 실행'} onclick={run}
        >{running
            ? name === '도구 실행'
                ? '실행 중'
                : '중단'
            : name === '재생성 비교'
              ? '버전 전환'
              : '생성 시작'}</button
    >
</div>
