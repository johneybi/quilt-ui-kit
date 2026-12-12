<script lang="ts">
    let { name }: { name: string } = $props();
    let active = $state(false),
        visits = $state(0),
        size = $state(100),
        events = $state(0),
        shown = $state(0);
    function event() {
        events++;
        if (!active) shown = events;
    }
    export function run() {
        active = !active;
        visits++;
        size = active ? 68 : 100;
        if (name === '탭 복귀') {
            events += 3;
            if (!active) shown = events;
        }
    }
</script>

<div class="stack">
    {#if name === '초기 진입 순서' || name === '재방문 진입'}
        {#key visits}<div class="stack paper">
                {#each ['QUILT', '새 프로젝트', '최근 문서', '작업 현황'] as item, i (item)}<div
                        class="line"
                        class:enter={name === '초기 진입 순서' || visits <= 1}
                        style:--order={i}
                    >
                        {item}
                    </div>{/each}
            </div>{/key}
        <button onclick={run}
            >{name === '재방문 진입' && visits ? '캐시로 복귀' : '화면 열기'}</button
        >
    {:else if name === '가상 키보드'}
        <div class="stack paper">
            <input
                placeholder="메시지 입력"
                aria-label="메시지"
                onfocus={() => (active = true)}
                onblur={() => (active = false)}
            /><button onclick={() => (active = false)}>전송</button>
            <div class="change" style:height={active ? '90px' : '0px'} style="overflow:hidden">
                {#each ['Q W E R T Y U', 'A S D F G H', 'Z X C V B N'] as line (line)}<p
                        class="pill"
                    >
                        {line}
                    </p>{/each}
            </div>
        </div>
    {:else if name === '탭 복귀'}
        <div class="paper stack">
            <small>{active ? '백그라운드 · ' + (events - shown) + '건 대기' : '활성 탭'}</small
            >{#key shown}<b class="enter">최신 기록 {shown}</b>{/key}<button onclick={event}
                >이벤트 수신</button
            ><button onclick={run}>{active ? '탭 복귀' : '탭 떠나기'}</button>
        </div>
    {:else if name === '언어 변경'}
        <div class="paper">
            <button
                dir={active ? 'rtl' : 'ltr'}
                class="change"
                style:width={active ? '90%' : '46%'}
                onclick={run}>{active ? 'الإعدادات العامة' : '일반 설정'}</button
            >
        </div>
    {:else if name === '테마 변경'}
        <div class="paper stack change" class:dark={active}>
            <b>나의 작업</b>
            <p>완료한 문서 12개</p>
            <button onclick={run}>{active ? '라이트' : '다크'} 모드</button>
        </div>
    {:else}
        <div
            class="paper change"
            style:width={size + '%'}
            style:height={active ? '198px' : '128px'}
        >
            <b>작업 공간</b>
            <div
                class="columns change"
                style:grid-template-columns={size < 80 ? '1fr 0fr' : '1fr 1fr'}
            >
                <span></span><span></span>
            </div>
        </div>
        {#if name === '창 크기 변경'}<input
                type="range"
                min="50"
                max="100"
                aria-label="화면 폭"
                bind:value={size}
            />{:else}<button onclick={run}>화면 회전</button>{/if}
    {/if}
</div>

<style>
    .dark,
    .dark button {
        background: #202735;
        color: #fff;
    }
    .columns {
        display: grid;
        gap: 8px;
        margin-top: 8px;
    }
    .columns span {
        height: 58px;
        background: var(--wash);
        border-radius: 9px;
    }
</style>
