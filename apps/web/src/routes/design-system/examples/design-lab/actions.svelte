<script lang="ts">
    import { resolve } from '$app/paths';
    import type { PreviewProps } from './previews';
    import ArrowRight from '@lucide/svelte/icons/arrow-right';
    import ArrowDown from '@lucide/svelte/icons/arrow-down';
    import Bell from '@lucide/svelte/icons/bell';
    import Bookmark from '@lucide/svelte/icons/bookmark';
    import Info from '@lucide/svelte/icons/info';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import { tick } from 'svelte';
    let { name, variant, contextual }: PreviewProps = $props();
    const id = $props.id();
    let active = $state(false);
    let tip = $state(false);
    let dismissed = $state(false);
    let closeButton = $state<HTMLButtonElement>();
    let opener = $state<HTMLButtonElement>();
    let destination = $state<HTMLDivElement>();
    const updates = [
        '새 프로젝트를 시작했어요',
        '멤버 2명이 참여했어요',
        '첫 시안을 공유했어요',
        '검토 요청을 보냈어요'
    ];
    async function toggleMask() {
        active = !active;
        await tick();
        (active ? opener : closeButton)?.focus();
    }
</script>

<div class="actions" data-v={variant}>
    {#if name === '구분선'}
        {#if contextual}<p>주문 번호 · QL-0421</p>{/if}
        <div class="receipt" class:vertical={variant === 2}>
            <div><small>주문 금액</small><strong>38,000원</strong></div>
            <span class="rule"></span>
            <div><small>배송비</small><strong>2,500원</strong></div>
        </div>
        {#if contextual}<strong>총 40,500원</strong>{/if}
    {:else if name === '건너뛰기 링크'}
        <a
            class="skip"
            href={'#' + id}
            onclick={(e) => {
                e.preventDefault();
                destination?.focus();
            }}>본문 바로가기 <ArrowDown size={15} /></a
        >
        {#if contextual}<nav aria-label="게시판 메뉴">
                <a href={resolve('/free')}>자유게시판</a><a href={resolve('/design-system')}
                    >디자인 시스템</a
                >
            </nav>{/if}
        <div class="destination" {id} bind:this={destination} tabindex="-1">오늘의 인기 글</div>
    {:else if name === '더 보기'}
        {#if contextual || active}
            <ul>
                {#each updates.slice(0, active ? 4 : 2) as update (update)}<li>{update}</li>{/each}
            </ul>
        {/if}
        <button class="more" aria-expanded={active} onclick={() => (active = !active)}
            >{active ? '접기' : '더 보기'}<ChevronDown size={16} /></button
        >
    {:else if name === '텍스트 버튼과 링크'}
        {#if contextual}<p>QUILT 컴포넌트의 사용법과 예제를 확인하세요.</p>{/if}
        <div class="links">
            <button aria-expanded={active} onclick={() => (active = !active)}
                >안내 {active ? '닫기' : '보기'}{#if variant === 2}<ChevronDown
                        size={15}
                    />{/if}</button
            >
            <a href={resolve('/design-system')}
                >문서 열기{#if variant === 2}<ArrowRight size={15} />{/if}</a
            >
        </div>
        {#if active}<p>각 컴포넌트의 예제 아래에서 코드를 펼쳐 보세요.</p>{/if}
    {:else if name === '아이콘 버튼'}
        <div class="inline">
            {#if contextual}<span>QUILT 디자인 노트</span>{/if}
            <button
                class="icon"
                aria-label="북마크"
                aria-pressed={active}
                onclick={() => (active = !active)}
                ><Bookmark size={21} fill={active ? 'currentColor' : 'none'} /></button
            >
        </div>
        {#if contextual}<small>{active ? '보관함에 저장됨' : '저장한 글이 없어요'}</small>{/if}
    {:else if name === '아이콘과 상태 점'}
        <button
            class="bell"
            aria-label={active ? '읽지 않음으로 표시' : '알림 3개 읽음으로 표시'}
            onclick={() => (active = !active)}
            ><Bell size={23} />{#if !active}<span class="dot">{variant === 1 ? '3' : ''}</span
                >{/if}</button
        >
        {#if contextual}<p>{active ? '모두 읽었어요' : '읽지 않은 알림 3개'}</p>{/if}
    {:else if name === '도구 설명'}
        <div class="inline">
            {#if contextual}링크 공유{/if}
            <div
                class="help"
                role="group"
                aria-label="공유 도움말"
                onpointerleave={() => {
                    tip = false;
                    dismissed = false;
                }}
            >
                <button
                    aria-label="공유 범위"
                    aria-describedby={id}
                    onpointerenter={() => (tip = true)}
                    onfocus={() => {
                        tip = true;
                        dismissed = false;
                    }}
                    onblur={() => {
                        tip = false;
                        dismissed = false;
                    }}
                    onclick={() => {
                        tip = true;
                        dismissed = false;
                    }}
                    onkeydown={(e) => {
                        if (e.key === 'Escape') dismissed = true;
                    }}><Info size={21} /></button
                >
                <span role="tooltip" {id} hidden={!tip || dismissed}>팀원만 볼 수 있어요</span>
            </div>
        </div>
    {:else if name === '배경 차단막'}
        <div class="scene">
            <div class="behind" inert={!active}>
                <strong>디자인 가이드</strong>
                <p>변경사항이 있습니다.</p>
                <button bind:this={opener} onclick={toggleMask}>닫기</button>
            </div>
            {#if !active}
                <button
                    class="mask"
                    aria-label="배경을 눌러 닫기"
                    onclick={toggleMask}
                    onkeydown={(e) => {
                        if (e.key === 'Escape') toggleMask();
                    }}
                ></button>
                <div class="dialog" role="dialog" aria-label="편집 확인">
                    <strong>편집을 마칠까요?</strong>
                    {#if contextual}<p>작성한 내용은 임시 저장됩니다.</p>{/if}
                    <button
                        bind:this={closeButton}
                        onclick={toggleMask}
                        onkeydown={(e) => {
                            if (e.key === 'Escape') toggleMask();
                        }}>계속 편집</button
                    >
                </div>
            {/if}
        </div>
    {/if}
</div>

<style>
    .actions {
        display: grid;
        justify-items: center;
        align-items: center;
        width: min(100%, 310px);
        gap: 16px;
        font-size: 14px;
        font-weight: 550;
        grid-template-columns: minmax(0, 1fr);
    }
    small,
    p,
    nav {
        color: var(--muted-foreground);
        font-size: 13px;
    }
    .receipt,
    ul {
        width: 100%;
    }
    .receipt div,
    .inline,
    .links,
    nav {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
    }
    .receipt div,
    li {
        padding: 12px 0;
    }
    li + li {
        border-top: 1px solid var(--line);
    }
    .rule {
        display: block;
        height: 1px;
        background: var(--line);
    }
    [data-v='1'] .rule {
        margin-inline: 18px;
    }
    .vertical {
        display: grid;
        grid-template-columns: 1fr 1px 1fr;
    }
    .vertical div {
        flex-direction: column;
        gap: 6px;
    }
    .vertical .rule {
        height: auto;
        margin-block: 7px;
    }
    button,
    a {
        display: inline-flex;
        gap: 5px;
        align-items: center;
        justify-content: center;
        border-radius: 10px;
        min-height: 38px;
    }
    .skip,
    .more,
    .links a,
    .scene button:not(.mask) {
        color: var(--ink-blue);
        padding: 0 12px;
    }
    [data-v='0'] .skip,
    .dialog button {
        background: var(--wash);
    }
    [data-v='1'] .skip,
    [data-v='1'] .more,
    [data-v='1'] .icon {
        box-shadow: inset 0 0 0 1px var(--line);
        background: var(--surface-solid);
    }
    .destination {
        width: 100%;
        padding: 12px;
        text-align: center;
        border-radius: 10px;
        background: var(--surface-solid);
    }
    .destination:focus {
        outline: 2px solid var(--blue);
    }
    [data-v='2'] .more {
        width: 100%;
        background: var(--wash);
    }
    [aria-expanded='true'] :global(svg) {
        transform: rotate(180deg);
    }
    [data-v='1'] .links > * {
        text-decoration: underline;
        text-underline-offset: 4px;
    }
    .icon,
    .bell,
    .help button {
        width: 44px;
        height: 44px;
        position: relative;
    }
    [data-v='0'] .icon {
        border-radius: 50%;
        background: var(--surface-solid);
        box-shadow: var(--panel-shadow);
    }
    .icon[aria-pressed='true'],
    button:hover,
    a:hover {
        color: var(--ink-blue);
        background: var(--wash);
    }
    .dot {
        position: absolute;
        top: 7px;
        right: 8px;
        border-radius: 20px;
        background: var(--destructive);
        width: 9px;
        height: 9px;
        box-shadow: 0 0 0 2px var(--background);
    }
    [data-v='1'] .dot {
        width: 18px;
        height: 18px;
        color: white;
        right: 0;
        top: 1px;
        font-size: 11px;
        line-height: 18px;
    }
    [data-v='2'] .dot {
        border: 2px solid var(--destructive);
        background: var(--background);
    }
    .help {
        position: relative;
    }
    [role='tooltip'] {
        position: absolute;
        bottom: 100%;
        left: 50%;
        translate: -50% 0;
        white-space: nowrap;
        border-radius: 9px;
        padding: 8px 12px;
        font-size: 12px;
        background: var(--foreground);
        color: var(--background);
        box-shadow: var(--panel-shadow);
    }
    [data-v='1'] [role='tooltip'] {
        top: 100%;
        bottom: auto;
    }
    [data-v='2'] [role='tooltip'] {
        background: var(--surface-solid);
        color: var(--foreground);
    }
    .scene {
        position: relative;
        width: 100%;
        display: grid;
        place-items: center;
        overflow: hidden;
        border-radius: 16px;
        background: var(--surface-solid);
        min-height: 228px;
    }
    .behind,
    .dialog {
        display: grid;
        gap: 12px;
        text-align: center;
        padding: 16px;
    }
    .scene .mask {
        position: absolute;
        inset: 0;
        background: rgb(12 21 35 / 0.26);
    }
    [data-v='1'] .mask {
        background: rgb(12 21 35 / 0.58);
    }
    [data-v='2'] .mask {
        backdrop-filter: blur(4px);
    }
    .dialog {
        position: absolute;
        border-radius: 14px;
        background: var(--surface-solid);
        box-shadow: var(--overlay-shadow);
        width: min(86%, 230px);
    }
</style>
