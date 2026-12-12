<script lang="ts">
    import { prefersReducedMotion } from 'svelte/motion';
    import { slide } from 'svelte/transition';
    import type { PreviewProps } from './previews';
    import Sun from '@lucide/svelte/icons/sun';
    import Moon from '@lucide/svelte/icons/moon';
    import Monitor from '@lucide/svelte/icons/monitor';
    import Bell from '@lucide/svelte/icons/bell';
    import Info from '@lucide/svelte/icons/info';
    import { Badge } from '$lib/components/ui/badge';
    import logo from '$lib/assets/logo.svg';
    import emblem from '$lib/assets/emblem.svg';
    let { name, variant, contextual }: PreviewProps = $props();
    let mode = $state(0);
    let expanded = $state(false);
    let period = $state('이번 주');
    let confirmed = $state(false);
    const modes = ['라이트', '다크', '시스템'];
    const icons = [Sun, Moon, Monitor];
    const orders = [
        '디자인 노트',
        '패브릭 커버',
        '스티커 세트',
        '일러스트 엽서',
        '마스킹 테이프',
        '컬러 샘플'
    ];
</script>

{#if name === '모드 전환'}
    <div class="choices" class:column={variant === 2}>
        {#each modes as label, i (label)}
            {@const Icon = icons[i]}
            <button
                aria-label={label}
                title={label}
                aria-pressed={mode === i}
                onclick={() => (mode = i)}
                ><Icon size={17} />{#if variant !== 1}{label}{/if}</button
            >
        {/each}
    </div>
    <div class="demo-theme" class:night={mode === 1} class:system={mode === 2}>
        <strong>{modes[mode]} 모드</strong><span>가나다 Aa 123</span>
        {#if contextual}<div class="mock">오늘 할 일 <b>3</b></div>{/if}
    </div>
{:else if name === '브랜드 조합'}
    <button
        class="brand-sample"
        class:column={variant === 2}
        class:night={expanded}
        aria-pressed={expanded}
        aria-label="로고 배경 반전"
        onclick={() => (expanded = !expanded)}
    >
        <img src={emblem} alt="QUILT" width="38" />{#if variant !== 1}<img
                src={logo}
                alt=""
                width="105"
            />{/if}</button
    >
    {#if contextual}<small>QUILT · 디자인 시스템</small>{/if}
{:else if name === '페이지 머리글'}
    <div class={variant === 1 ? 'stack' : 'spread'}>
        <div>
            <h4>매출 현황</h4>
            {#if variant !== 2}<small>결제 완료 기준</small>{/if}
        </div>
        <select aria-label="집계 기간" bind:value={period}
            ><option>이번 주</option><option>지난주</option></select
        >
    </div>
    {#if contextual}<strong class="money"
            >{period === '이번 주' ? '3,240,000' : '2,980,000'}원</strong
        >{/if}
{:else if name === '섹션 머리글'}
    <div class="spread">
        <div class="cluster">
            {#if variant === 0}<Bell size={17} />{/if}<strong>알림</strong>{#if variant === 1}<Badge
                    data-tag
                    variant="info">3</Badge
                >{:else}<output>3</output>{/if}
        </div>
        <button aria-expanded={expanded} onclick={() => (expanded = !expanded)}
            >{expanded ? '접기' : '전체 보기'}</button
        >
    </div>
    {#each ['새 댓글이 달렸어요', '검토 요청이 도착했어요', '프로필이 변경됐어요'].slice(0, expanded ? 3 : contextual ? 1 : 0) as notice (notice)}<p
        >
            {notice}
        </p>{/each}
{:else if name === '콘텐츠 카드 구조'}
    <article class="sheet" class:raised={variant === 1} class:soft={variant === 2}>
        <div class="spread">
            <strong>모바일 앱 개선</strong><button
                aria-expanded={expanded}
                onclick={() => (expanded = !expanded)}>{expanded ? '접기' : '상세'}</button
            >
        </div>
        <p>디자인 검토 · 8개 중 6개 완료</p>
        <div class="meter"><span style="width:75%"></span></div>
        {#if expanded}<p transition:slide={{ duration: prefersReducedMotion.current ? 0 : 260 }}>
                남은 일 · 아이콘 정리, 접근성 점검
            </p>{/if}
        {#if contextual}<hr />
            <small>담당자 민서 · 금요일까지</small>{/if}
    </article>
{:else if name === '전체 폭 카드'}
    <div class="sheet full" class:inset={variant === 1}>
        <strong>주문 상품</strong>
        <div>
            {#each orders.slice(0, 2) as order, i (order)}<div class="row">
                    <span>{order}</span><output>{i + 1}개</output>
                </div>{/each}
            {#if expanded}
                <div
                    class="extra"
                    transition:slide={{ duration: prefersReducedMotion.current ? 0 : 340 }}
                >
                    {#each orders.slice(2) as order, i (order)}
                        <div class="row extra-row" style:--delay={i * 35 + 'ms'}>
                            <span>{order}</span><output>{i + 3}개</output>
                        </div>
                    {/each}
                </div>
            {/if}
        </div>
        <button aria-expanded={expanded} onclick={() => (expanded = !expanded)}
            >{expanded ? '접기' : '4건 더 보기'}</button
        >
    </div>
    {#if contextual}<small>주문 번호 QL-2038</small>{/if}
{:else if name === '고정 하단 동작'}
    <div class="checkout" role="region" aria-label="주문 상품">
        {#each orders as order (order)}<div class="row">{order}<span>5,000원</span></div>{/each}
        <div class="sticky-actions">
            {#if variant === 1}<button onclick={() => (confirmed = false)}>취소</button
                >{:else if variant === 2}<strong>30,000원</strong>{/if}
            <button class="primary" onclick={() => (confirmed = !confirmed)}
                >{confirmed ? '확인 완료' : '주문 확인'}</button
            >
        </div>
    </div>
    {#if contextual}<p>배송비 무료 · 상품 6개</p>{/if}
{:else if name === '하단 안내 영역'}
    {#if contextual}<strong>결제 금액 30,000원</strong>{/if}
    <div class={variant === 1 ? 'sheet' : 'cluster'}>
        <Info size={16} /><strong>배송 전까지 취소할 수 있어요.</strong>
        {#if variant === 2}<button onclick={() => (expanded = !expanded)}
                >{expanded ? '접기' : '안내 보기'}</button
            >{/if}
        {#if expanded || variant !== 2}<p>발송 이후에는 반품 배송비가 발생할 수 있어요.</p>{/if}
    </div>
    <button class="primary" onclick={() => (confirmed = !confirmed)}
        >{confirmed ? '확인했어요' : '안내 확인'}</button
    >
{/if}

<style>
    .column {
        flex-direction: column;
        align-items: stretch;
    }
    .demo-theme,
    .brand-sample {
        display: flex;
        gap: 12px;
        align-items: center;
        justify-content: center;
        padding: 26px 16px;
        background: #fff;
        color: #253039;
        border-radius: 14px;
        box-shadow: inset 0 0 0 1px var(--line);
    }
    .demo-theme {
        flex-direction: column;
    }
    .demo-theme span {
        font-size: 22px;
        font-weight: 650;
    }
    .mock {
        display: flex;
        width: 100%;
        justify-content: space-between;
        border-top: 1px solid currentColor;
        padding-top: 12px;
    }
    .night,
    .brand-sample.night:hover {
        background: #20262b;
        color: white;
    }
    .night img {
        filter: brightness(0) invert(1);
    }
    @media (prefers-color-scheme: dark) {
        .system {
            background: #20262b;
            color: white;
        }
    }
    :global(.study) .sheet.raised {
        background: var(--surface-solid);
        box-shadow: var(--panel-shadow);
    }
    :global(.study) .sheet.soft {
        background: var(--wash);
        box-shadow: none;
    }
    :global(.study) .sheet.full {
        padding-inline: 0;
    }
    .full > strong,
    .full .row {
        padding-inline: 16px;
    }
    .full.inset > div {
        margin-inline: 14px;
    }
    .extra {
        border-top: 1px solid var(--line);
    }
    .checkout {
        max-height: 204px;
        overflow: auto;
        scrollbar-width: thin;
        background: var(--surface-solid);
        border-radius: 12px;
        padding-inline: 14px;
    }
    .sticky-actions {
        display: flex;
        position: sticky;
        bottom: 0;
        align-items: center;
        gap: 8px;
        background: var(--surface-solid);
        padding-block: 12px;
        border-top: 1px solid var(--line);
    }
    .sticky-actions .primary {
        flex: 1;
    }
</style>
