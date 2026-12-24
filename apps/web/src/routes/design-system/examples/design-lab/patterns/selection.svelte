<script lang="ts">
    let { name }: { name: string } = $props();

    let selected = $state(0),
        hover = $state(-1),
        chips = $state([0]),
        end = $state(-1);
    let buttons = $state<HTMLButtonElement[]>([]);
    let left = $state(0),
        top = $state(0),
        width = $state(0);
    const labels = $derived(
        name === '밑줄 추적'
            ? ['전체', '결제 완료', '입금 대기', '취소 및 환불']
            : ['전체', '진행 중', '완료']
    );
    $effect(() => {
        const target = buttons[selected];
        if (!target) return;
        function align() {
            left = target.offsetLeft;
            top = target.offsetTop;
            width = target.offsetWidth;
        }
        const observer = new ResizeObserver(align);
        observer.observe(target.parentElement!);
        buttons.forEach((b) => {
            if (b) observer.observe(b);
        });
        align();
        return () => observer.disconnect();
    });
    function choose(i: number) {
        if (name === '다중 선택') {
            chips = chips.includes(i) ? chips.filter((v) => v !== i) : [...chips, i];
            return;
        }
        if (name === '범위 미리보기' && end === -1) {
            end = i;
            return;
        }
        end = -1;
        selected = i;
    }
    export function run() {
        if (name === '체크 그리기') {
            selected = (selected + 1) % 3;
            return;
        }
        if (name === '별점 채움') {
            selected = 4;
            return;
        }
        choose(name === '범위 미리보기' ? 4 : 1);
    }
</script>

<div class="paper stack">
    {#if name === '토글 손잡이'}
        <div class="between">
            알림 받기<button
                class="switch change"
                role="switch"
                aria-checked={!!selected}
                aria-label="알림"
                onclick={() => (selected = 1 - selected)}
                ><span class="change" style:transform={'translateX(' + selected * 23 + 'px)'}
                ></span></button
            >
        </div>
    {:else if name === '체크 그리기'}
        <button
            role="checkbox"
            aria-checked={selected === 0 ? 'mixed' : selected === 1}
            onclick={run}
            class="row"
            ><svg width="22" height="22" viewBox="0 0 22 22"
                ><rect width="22" height="22" rx="6" fill="var(--wash)" /><path
                    d={selected === 0 ? 'M5 11H17' : 'M5 11L9 15L17 7'}
                    stroke="currentColor"
                    fill="none"
                    stroke-width="2"
                    stroke-dasharray="20"
                    style:stroke-dashoffset={selected === 2 ? 20 : selected === 0 ? 10 : 0}
                    style:transition="stroke-dashoffset var(--timing)"
                /></svg
            >전체 선택 · {['일부', '전체', '없음'][selected]}</button
        >
    {:else if name === '별점 채움'}
        <div class="row">
            {#each [1, 2, 3, 4, 5] as score (score)}<button
                    class="star change"
                    class:gold={score <= (hover >= 0 ? hover : selected)}
                    aria-label={score + '점'}
                    onpointerenter={() => (hover = score)}
                    onpointerleave={() => (hover = -1)}
                    onclick={() => (selected = score)}>★</button
                >{/each}
        </div>
        <b>확정 {selected}점</b>
    {:else if name === '범위 미리보기'}
        <b
            >12월 · {Math.min(selected, end < 0 ? selected : end) + 1}일 {end >= 0
                ? '~ ' + (Math.max(end, selected) + 1) + '일'
                : ''}</b
        >
        <div class="days">
            {#each Array.from({ length: 14 }, (_, i) => i) as i (i)}<button
                    class="change"
                    aria-pressed={i === selected || i === end}
                    class:chosen={i > Math.min(selected, end) &&
                        i < Math.max(selected, end) &&
                        end >= 0}
                    onclick={() => choose(i)}>{i + 1}</button
                >{/each}
        </div>
    {:else if name === '다중 선택'}
        <div class="row">
            {#each ['기획', '디자인', '개발', '테스트'] as chip, i (chip)}<button
                    class="change"
                    aria-pressed={chips.includes(i)}
                    onclick={() => choose(i)}
                    >{chip}{#if chips.includes(i)}<span class="enter"> ✓</span>{/if}</button
                >{/each}
        </div>
        <b>{chips.length}개 선택</b>
    {:else}
        <div class="row tabs">
            <i
                class="change"
                class:underline={name === '밑줄 추적'}
                style:width={width + 'px'}
                style:transform={'translate(' + left + 'px,' + top + 'px)'}
            ></i>
            {#each labels as label, i (label)}<button
                    bind:this={buttons[i]}
                    aria-pressed={selected === i}
                    onclick={() => choose(i)}>{label}</button
                >{/each}
        </div>
        {#key selected}<div class="slide">
                {#each ['프로젝트 계획', '모션 가이드', '리뷰 기록'].slice(0, name === '탭 전환' ? 3 - selected : 1) as row (row)}<p
                        class="line"
                    >
                        {labels[selected]} · {row}
                    </p>{/each}
            </div>{/key}
    {/if}
</div>

<style>
    .tabs {
        position: relative;
    }
    .tabs i {
        position: absolute;
        left: 0;
        top: 0;
        height: 38px;
        background: var(--wash);
        border-radius: 10px;
    }
    .tabs .underline {
        height: 2px;
        margin-top: 36px;
        background: var(--blue);
    }
    .tabs button {
        position: relative;
        background: transparent;
        border: none;
    }
    .switch {
        width: 54px;
        padding: 4px;
        border-radius: 20px;
        background: var(--line);
    }
    .switch[aria-checked='true'] {
        background: var(--blue);
    }
    .switch span {
        display: block;
        width: 21px;
        height: 21px;
        border-radius: 50%;
        background: white;
    }
    .days {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
    }
    .days button,
    .star {
        padding: 6px 0;
        border: none;
    }
    .days [aria-pressed='true'] {
        background: var(--blue);
        color: white;
    }
    .star {
        font-size: 26px;
        color: var(--line);
    }
    .gold {
        color: #f4ac29;
    }
</style>
