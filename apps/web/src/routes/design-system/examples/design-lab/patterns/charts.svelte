<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    let changed = $state(false),
        point = $state(1),
        number = $state(0),
        started = $state(false);
    const values = $derived(changed ? [36, 52, 24, 66, 48, 84] : [15, 34, 28, 47, 70, 54]);
    const isNumber = $derived(name === '수치 전환' || name === '자리수 변화');
    const amount = $derived(
        name === '자리수 변화' ? (changed ? 1000 : 999) : changed ? 172800 : 124000
    );
    export function run() {
        const from = started ? number : amount;
        changed = !changed;
        started = true;
        point = (point + 3) % 6;
        if (isNumber) player.tween((t) => (number = Math.round(from + (amount - from) * t)));
    }
</script>

<div class="stack paper">
    {#if isNumber}
        <small>이번 달 합계</small>
        <div class="row">
            <span class="big" aria-hidden="true" style="min-width:106px;user-select:none"
                >{(started ? number : amount).toLocaleString('ko-KR')}</span
            >원
        </div>
        <small role="status">확정 {amount.toLocaleString('ko-KR')}원</small>
    {:else if name === '막대 비교'}
        {#each values as v, i (i)}<div class="bars">
                <small>{i + 1}월</small>
                <div class="track"><span class="fill" style:width={v + '%'}></span></div>
                {v}
            </div>{/each}
    {:else if name === '비중 변경'}
        <div class="row">
            <svg width="118" height="118" viewBox="0 0 100 100" aria-label="작업 비중"
                ><circle
                    cx="50"
                    cy="50"
                    r="38"
                    stroke="var(--line)"
                    stroke-width="14"
                    fill="none"
                /><circle
                    cx="50"
                    cy="50"
                    r="38"
                    stroke="var(--blue)"
                    stroke-width="14"
                    fill="none"
                    pathLength="100"
                    stroke-dasharray="100"
                    stroke-dashoffset={changed ? 24 : 58}
                    transform="rotate(-90 50 50)"
                    style:transition="stroke-dashoffset var(--timing)"
                /></svg
            ><b>완료 {changed ? 76 : 42}% · 대기 {changed ? 24 : 58}%</b>
        </div>
    {:else}
        <div class="between">
            <b>{name === '축과 범위 변경' && changed ? '주간 · 만원' : '월간 · 원'}</b><span
                >{name === '데이터 포인트 추적'
                    ? point + 1 + '번째 · ' + values[point]
                    : values.join(' · ')}</span
            >
        </div>
        <svg
            viewBox="0 0 260 110"
            aria-label="추이"
            style="width:100%"
            role="img"
            onpointermove={(e) => {
                if (name === '데이터 포인트 추적')
                    point = Math.max(
                        0,
                        Math.min(
                            5,
                            Math.round(
                                ((e.clientX - e.currentTarget.getBoundingClientRect().left) /
                                    e.currentTarget.clientWidth) *
                                    5
                            )
                        )
                    );
            }}
        >
            <path d="M5 10V100H255" stroke="var(--line)" fill="none" />
            {#key changed}<polyline
                    points={values.map((v, i) => i * 48 + 10 + ',' + (100 - v)).join(' ')}
                    stroke="var(--blue)"
                    stroke-width="3"
                    fill="none"
                    pathLength="100"
                    class:draw={name === '최초 경로 그리기'}
                    class:enter={name !== '최초 경로 그리기' && name !== '데이터 포인트 추적'}
                />{/key}
            {#if name === '데이터 포인트 추적'}<g
                    class="change"
                    style:transform={'translateX(' + (point * 48 + 10) + 'px)'}
                    ><path d="M0 0V100" stroke="var(--line)" /><circle
                        r="5"
                        cy={100 - values[point]}
                        fill="var(--blue)"
                    /></g
                >{/if}
        </svg>
        {#if name === '데이터 포인트 추적'}<input
                type="range"
                min="0"
                max="5"
                bind:value={point}
                aria-label="데이터 위치"
            />{/if}
    {/if}
    <button onclick={run}
        >{name === '최초 경로 그리기'
            ? '다시 그리기'
            : name === '데이터 포인트 추적'
              ? '다음 지점'
              : '데이터 전환'}</button
    >
</div>

<style>
    .bars {
        display: grid;
        align-items: center;
        grid-template-columns: 30px 1fr 22px;
        gap: 8px;
    }
    .draw {
        stroke-dasharray: 100;
        animation: draw var(--timing) backwards;
    }
    @keyframes draw {
        from {
            stroke-dashoffset: 100;
        }
    }
</style>
