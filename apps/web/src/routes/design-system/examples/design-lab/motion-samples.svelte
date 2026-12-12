<script lang="ts">
    import { SvelteSet } from 'svelte/reactivity';
    import { gsap } from 'gsap';
    import { Tween, prefersReducedMotion } from 'svelte/motion';
    import { cubicOut } from 'svelte/easing';
    import { fly, fade } from 'svelte/transition';
    import { tick } from 'svelte';
    import SelectionMarker from '../overview-lab/selection-marker.svelte';
    import AnimatedNumber from '../overview-lab/animated-number.svelte';
    import Keycap from './keycap.svelte';
    import type { PreviewProps } from './previews';
    import PanelLeft from '@lucide/svelte/icons/panel-left';
    import Check from '@lucide/svelte/icons/check';
    import emblem from '$lib/assets/emblem.svg';

    let { name, variant, contextual }: PreviewProps = $props();
    const reduced = $derived(prefersReducedMotion.current);
    const duration = $derived(reduced ? 0 : 320);
    const id = $props.id();
    const labels = ['전체', '주문', '환불'];
    const orders = ['노트 · 주문', '패브릭 커버 · 주문', '스티커 · 환불'];
    const weeks = [
        [28, 43, 32, 57, 48, 72, 62],
        [60, 29, 45, 36, 64, 50, 87]
    ];
    const chart = new Tween(weeks[0], { easing: cubicOut });
    let active = $state(false);
    let selected = $state(0);
    let previous = $state(0);
    function select(index: number) {
        if (index === selected) return;
        previous = selected;
        selected = index;
    }
    let sequence = $state(0);
    let ready = $state(0);
    let pending = $state(false);
    let buttons = $state<HTMLButtonElement[]>([]);
    let trigger = $state<HTMLButtonElement>();
    let close = $state<HTMLButtonElement>();
    const cache = new SvelteSet([0]);
    const visibleIndex = $derived(name === '비동기 전환' ? ready : selected);
    const list = $derived(
        orders.filter((row) => !visibleIndex || row.includes(labels[visibleIndex]))
    );
    const amount = $derived(active ? 184500 : 96000);
    const rows = $derived(
        name === '초기 진입 순서'
            ? ['QUILT', '스토어 개요', '오늘 주문  ·  23건', '결제 완료  ·  21건']
            : ['새로운 댓글이 도착했어요', '시안 검토를 요청했어요', '리뷰를 완료했어요']
    );
    function entrance(node: HTMLElement) {
        if (reduced) return;
        const first = name === '초기 진입 순서';
        const targets = Array.from(node.children);
        if (variant === 1 && first) targets.push(...targets.splice(0, 2));
        const context = gsap.context(() => {
            gsap.from(targets, {
                opacity: 0,
                y: 12,
                duration: 0.42,
                ease: 'power3.out',
                stagger:
                    variant === 2
                        ? 0
                        : {
                              each: first ? 0.09 : 0.055,
                              from: variant === 1 && !first ? 'end' : 'start'
                          },
                clearProps: 'opacity,transform'
            });
        }, node);
        return { destroy: () => context.revert() };
    }
    $effect(() => {
        if (name === '차트 전환')
            chart.set(weeks[Number(active)], { duration: reduced || variant === 1 ? 0 : 520 });
    });
    $effect(() => {
        if (name !== '비동기 전환') return;
        const requested = selected;
        if (variant === 2 && cache.has(requested)) {
            ready = requested;
            pending = false;
            return;
        }
        pending = true;
        const timer = setTimeout(() => {
            cache.add(requested);
            ready = requested;
            pending = false;
        }, 650);
        return () => clearTimeout(timer);
    });
    function key(e: KeyboardEvent, i: number) {
        let index: number;
        switch (e.key) {
            case 'ArrowRight':
                index = (i + 1) % labels.length;
                break;
            case 'ArrowLeft':
                index = (i + labels.length - 1) % labels.length;
                break;
            case 'Home':
                index = 0;
                break;
            case 'End':
                index = labels.length - 1;
                break;
            case 'Escape':
                if (name !== '키보드 탐색') return;
                index = 0;
                break;
            default:
                return;
        }
        e.preventDefault();
        select(index);
        buttons[index]?.focus();
    }
    async function drawer(show: boolean) {
        active = show;
        await tick();
        (show ? close : trigger)?.focus();
    }
</script>

{#if name === '초기 진입 순서' || name === '목록 등장 순서'}
    {#key [sequence, reduced].join('-')}
        <div class="sheet" use:entrance>
            {#each rows as row, i (row)}
                {#if i === 0 && name === '초기 진입 순서'}<div class="cluster">
                        <img src={emblem} width="22" alt="" /><strong>{row}</strong>
                    </div>
                {:else}<div class="row">
                        <strong>{row}</strong>{#if contextual}<small>{i + 1}분 전</small>{/if}
                    </div>{/if}
            {/each}
        </div>
    {/key}
    <button onclick={() => sequence++}>다시 재생</button>
{:else if name === '화면 전환' || name === '동작 감소'}
    {@const instant = reduced || (name === '동작 감소' && variant === 2)}
    {@const fadeOnly = name === '동작 감소' ? variant === 1 : variant === 0}
    <div class="stage">
        {#key active}
            <div
                class="sheet"
                in:fly={{
                    x: fadeOnly || variant === 2 ? 0 : active ? 32 : -32,
                    y: variant === 2 ? 16 : 0,
                    duration: instant ? 0 : 380,
                    easing: cubicOut
                }}
            >
                <strong>{active ? '주문 상세' : '주문 내역'}</strong>
                <p>{active ? '결제 완료 · 24,000원' : '오늘 접수 12건'}</p>
            </div>{/key}
    </div>
    <button onclick={() => (active = !active)}>{active ? '목록으로' : '주문 열기'}</button>
    {#if reduced}<small>시스템 동작 감소 적용 중</small>{/if}
{:else if name === '탭 전환' || name === '선택 표시 이동' || name === '키보드 탐색' || name === '비동기 전환'}
    <div class="choices moving" role="tablist" aria-label="거래 구분" class:pill={variant === 2}>
        <SelectionMarker value={labels[selected]} duration={0.22} underline={variant === 1} />
        {#each labels as label, i (label)}
            <button
                bind:this={buttons[i]}
                role="tab"
                id={id + '-tab-' + i}
                aria-controls={id + '-results'}
                aria-selected={selected === i}
                tabindex={selected === i ? 0 : -1}
                onclick={() => select(i)}
                onkeydown={(e) => key(e, i)}>{label}</button
            >
        {/each}
    </div>
    {#if name === '키보드 탐색'}<div class="cluster">
            <Keycap label="←" /><Keycap label="→" /><small>이동</small><Keycap label="Esc" /><small
                >처음</small
            >
        </div>{/if}
    <div
        id={id + '-results'}
        role="tabpanel"
        tabindex="0"
        aria-labelledby={id + '-tab-' + selected}
        aria-busy={pending}
        class:sheet={name === '비동기 전환'}
        class:resize={name === '탭 전환' && variant === 0}
        class:results={name !== '선택 표시 이동' || contextual}
    >
        {#if name === '선택 표시 이동' && !contextual}
            <small>{labels[selected]} {list.length}건</small>
        {:else if pending && variant === 0}
            {#each labels as label (label)}<span class="loading"></span>{/each}
        {:else}
            {#key visibleIndex}
                {@const shift = name === '탭 전환' && variant === 1}
                <div
                    class="entries"
                    style:--rows={list.length}
                    in:fly={{
                        duration: reduced ? 0 : 210,
                        x: shift ? (selected > previous ? 16 : -16) : 0,
                        easing: cubicOut
                    }}
                >
                    {#each list as row (row)}
                        <div class="row">
                            <span>{row}</span><small>{orders.indexOf(row) + 1}개</small>
                        </div>
                    {/each}
                </div>
            {/key}
        {/if}
    </div>
    {#if name === '비동기 전환'}
        <small role="status"
            >{pending
                ? variant === 0
                    ? labels[selected] + ' 불러오는 중'
                    : labels[ready] + ' 표시 중 · ' + labels[selected] + ' 불러오는 중'
                : labels[ready] + ' ' + list.length + '건'}</small
        >
    {/if}
{:else if name === '사이드바 전환'}
    <div
        class="sidebar"
        class:closed={active}
        class:hide={variant === 1}
        class:fast={variant === 2}
    >
        <div>
            <strong>메뉴</strong>
            <p>주문</p>
            <p>상품</p>
        </div>
        <div>
            <button
                aria-expanded={!active}
                aria-label="사이드바 전환"
                onclick={() => (active = !active)}
                ><PanelLeft size={16} />{active ? '열기' : '접기'}</button
            >
            <h4>최근 주문</h4>
            <small>12건</small>
        </div>
    </div>
{:else if name === '서랍 진입과 이탈'}
    <div class="drawer-stage">
        <button
            bind:this={trigger}
            aria-expanded={active}
            aria-haspopup="dialog"
            disabled={active}
            onclick={() => drawer(true)}>주문 상세 열기</button
        >
        {#if active}
            <button
                class="scrim"
                tabindex="-1"
                onmousedown={(e) => e.preventDefault()}
                aria-label="배경 닫기"
                transition:fade={{ duration: duration * 0.6 }}
                onclick={() => drawer(false)}
            ></button>
            <div
                class="drawer"
                role="dialog"
                aria-label="주문 상세"
                tabindex="-1"
                class:bottom={variant === 1}
                class:left={variant === 2}
                in:fly={{
                    x: [120, 0, -120][variant],
                    y: variant === 1 ? 80 : 0,
                    duration,
                    easing: cubicOut
                }}
                out:fly={{
                    x: [120, 0, -120][variant],
                    y: variant === 1 ? 80 : 0,
                    duration: duration * 0.6
                }}
            >
                <strong>주문 #204</strong>
                <p>결제 완료</p>
                <button
                    bind:this={close}
                    onblur={(e) => {
                        if (
                            active &&
                            e.relatedTarget instanceof HTMLElement &&
                            !e.relatedTarget.closest('.drawer-stage')
                        )
                            active = false;
                    }}
                    onkeydown={(e) => {
                        if (e.key === 'Escape') drawer(false);
                    }}
                    onclick={() => drawer(false)}>닫기</button
                >
            </div>{/if}
    </div>
{:else if name === '카드·버튼 피드백'}
    <button
        class="sheet press"
        class:lift={variant === 0}
        class:shrink={variant === 1}
        class:glow={variant === 2}
        aria-pressed={active}
        onclick={() => (active = !active)}
    >
        <strong>디자인 가이드</strong><span>{active ? '저장됨' : '보관함에 저장'}</span></button
    >
{:else if name === '수치 전환'}
    <output class="money"
        >{#if variant === 0}<AnimatedNumber value={amount} unit="원" />
        {:else}{#key active}<span
                    class="inline-block"
                    in:fly={{ y: 10, duration: variant === 1 ? duration : 0 }}
                    >{amount.toLocaleString('ko-KR')}원</span
                >{/key}{/if}</output
    >
    <button onclick={() => (active = !active)}>{active ? '지난주' : '이번 주'}</button>
{:else if name === '차트 전환'}
    <div class="plot" class:draw={variant === 1}>
        {#if variant === 2}<div
                class="columns"
                role="img"
                aria-label={'일별 주문 ' + weeks[Number(active)].join(', ')}
            >
                {#each chart.current as height, i (i)}<span style:height={height + '%'}
                    ></span>{/each}
            </div>
        {:else}<svg
                viewBox="0 0 260 104"
                role="img"
                aria-label={'일별 주문 ' + weeks[Number(active)].join(', ')}
            >
                {#key variant === 1 && active}<polyline
                        points={chart.current.map((v, i) => 5 + i * 41 + ',' + (100 - v)).join(' ')}
                        fill="none"
                        stroke="var(--blue)"
                        stroke-width="3"
                        stroke-linejoin="round"
                    />{/key}</svg
            >{/if}
    </div>
    <button onclick={() => (active = !active)}>{active ? '지난주' : '이번 주'}</button>
{:else if name === '상태 점과 강조'}
    <div class="center">
        <span
            class="signal"
            class:pulse={variant === 0 && !active}
            class:blink={variant === 1 && !active}
            class:away={active}
        ></span><strong>{active ? '자리 비움' : '온라인'}</strong>
    </div>
    <button onclick={() => (active = !active)}>상태 변경</button>
{:else if name === '진행 애니메이션'}
    <div class="meter" role="progressbar" aria-label="자료 전송" aria-valuenow={active ? 100 : 24}>
        <span
            class:stepped={variant === 1}
            class:instant={variant === 2}
            style:width={active ? '100%' : '24%'}
        ></span>
    </div>
    <div class="spread">
        <output>{active ? '100%' : '24%'}</output><button onclick={() => (active = !active)}
            >{active ? '다시 시작' : '전송 완료'}</button
        >
    </div>
{:else if name === '스크롤 안정성'}
    <div class="scroll-area" class:balanced={variant === 1} class:always={variant === 2}>
        <strong>주문 상품</strong
        >{#each Array.from({ length: active ? 12 : 2 }, (_, i) => i + 1) as i (i)}<div class="row">
                상품 {i}<small>{i}개</small>
            </div>{/each}
    </div>
    <button onclick={() => (active = !active)}>{active ? '접기' : '전체 보기'}</button>
{:else if name === '상태 전달'}
    <div class="spread">
        <strong>시안 검토</strong><button aria-pressed={active} onclick={() => (active = !active)}
            >{active ? '되돌리기' : '완료'}</button
        >
    </div>
    <div role="status">
        {#key active}<div class="cluster" in:fade={{ duration }}>
                {#if variant === 0}<output>{active ? 0 : 1}건 남음</output
                    >{:else if variant === 1}{#if active}<Check size={18} />{/if}{active
                        ? '완료'
                        : '진행 중'}{:else}{active
                        ? '오늘 할 일을 모두 마쳤어요.'
                        : '검토할 시안이 하나 있어요.'}{/if}
            </div>{/key}
    </div>
{/if}

<style>
    .results {
        --row-height: max(42px, 3em);
        min-height: calc(3 * var(--row-height));
        align-content: start;
        overflow: clip;
    }
    .results.sheet {
        min-height: calc(3 * var(--row-height) + 32px);
        gap: 0;
        padding: 16px;
    }
    .results .row {
        height: var(--row-height);
        padding-block: 0;
    }
    .results .loading {
        align-self: center;
        margin-block: calc((var(--row-height) - 14px) / 2);
    }
    .resize .entries {
        overflow: hidden;
        max-height: calc(var(--rows) * var(--row-height));
    }
    .stage {
        overflow: hidden;
    }
    .choices.moving button {
        min-height: 40px;
        min-width: 50px;
    }
    .choices.pill {
        border-radius: 24px;
    }
    .sidebar {
        display: grid;
        grid-template-columns: 90px 1fr;
        background: var(--surface-solid);
        border-radius: 14px;
        overflow: hidden;
    }
    .sidebar > div {
        padding: 12px;
        overflow: hidden;
        white-space: nowrap;
    }
    .sidebar > div:first-child {
        background: var(--wash);
        line-height: 2.3;
    }
    .sidebar.closed {
        grid-template-columns: 52px 1fr;
    }
    .sidebar.closed.hide {
        grid-template-columns: 0 1fr;
    }
    .sidebar.closed.hide > div:first-child {
        padding: 0;
    }
    .drawer-stage {
        position: relative;
        display: grid;
        place-items: center;
        overflow: hidden;
        min-height: 184px;
        border-radius: 14px;
        background: var(--surface-solid);
    }
    .drawer-stage .scrim {
        position: absolute;
        inset: 0;
        background: #111a294d;
    }
    .drawer {
        position: absolute;
        right: 0;
        inset-block: 0;
        width: 74%;
        display: grid;
        place-content: center;
        gap: 9px;
        background: var(--surface-solid);
    }
    .bottom {
        top: auto;
        width: 100%;
        padding: 12px;
    }
    .left {
        right: auto;
        left: 0;
    }
    .columns {
        height: 110px;
        display: flex;
        align-items: end;
        gap: 6px;
    }
    .columns span {
        flex: 1;
        border-radius: 5px;
        background: var(--blue);
    }
    .signal {
        position: relative;
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--success);
    }
    .signal.away {
        background: var(--muted-foreground);
    }
    .loading {
        height: 14px;
        width: 85%;
        border-radius: 6px;
        background: var(--line);
    }
    .scroll-area {
        height: 148px;
        overflow: auto;
        scrollbar-gutter: stable;
    }
    .balanced {
        scrollbar-gutter: stable both-edges;
    }
    .always {
        overflow-y: scroll;
    }
    .scroll-area strong {
        position: sticky;
        top: 0;
        display: block;
        background: var(--surface-solid);
        padding: 7px;
    }
    @media (prefers-reduced-motion: no-preference) {
        @starting-style {
            .resize .entries {
                max-height: 0;
            }
        }
        .resize .entries {
            transition: max-height 210ms var(--motion-out);
        }
        .sidebar {
            transition: grid-template-columns 360ms var(--motion-out);
        }
        .sidebar.fast {
            transition-duration: 160ms;
        }
        .press.lift:hover {
            translate: 0 -4px;
            box-shadow: var(--overlay-shadow);
        }
        .press.lift {
            transition:
                translate 220ms var(--motion-out),
                box-shadow 220ms;
        }
        .press.shrink:active {
            scale: 0.9;
        }
        .press.glow:hover {
            box-shadow: 0 0 0 5px var(--wash);
        }
        .pulse::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 50%;
            background: inherit;
            animation: ripple 1.6s ease-out 3;
        }
        .blink,
        .loading {
            animation: blink 1.1s ease-in-out 4 alternate;
        }
        .meter span.stepped {
            transition: width 0.8s steps(5);
        }
        .meter span.instant {
            transition: none;
        }
    }
    @keyframes ripple {
        to {
            scale: 3;
            opacity: 0;
        }
    }
    @keyframes blink {
        to {
            opacity: 0.35;
        }
    }
</style>
