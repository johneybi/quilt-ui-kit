<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    let amount = $state(1),
        count = $state(0),
        checked = $state(false),
        busy = $state(false),
        status = $state(''),
        remaining = $state(10);
    function countdown() {
        busy = true;
        player.after(1000, () => {
            remaining--;
            if (remaining > 0) countdown();
            else busy = false;
        });
    }
    function approve(ok: boolean) {
        if (busy) return;
        busy = true;
        status = ok ? '승인' : '반려';
        count++;
        player.after(700, () => (busy = false));
    }
    export function run() {
        switch (name) {
            case '수량 변경':
                amount++;
                break;
            case '장바구니 담기':
                count++;
                break;
            case '주문 확정 대기':
                if (!busy && !checked) {
                    busy = true;
                    player.after(1400, () => {
                        busy = false;
                        checked = true;
                    });
                }
                break;
            case '승인 대기열':
                approve(true);
                break;
            case '단계 진행':
                count = (count + 1) % 3;
                break;
            case '시간 제한':
                if (busy) remaining += 5;
                else {
                    remaining = 10;
                    countdown();
                }
                break;
            default:
                checked = !checked;
        }
    }
</script>

<div class="paper stack">
    {#if name === '시간 제한'}<b>{remaining ? '예약 유지 · ' + remaining + '초' : '예약 만료'}</b>
        <div class="track">
            <span class="fill" style:width={Math.min(100, remaining * 10) + '%'}></span>
        </div>
        <button onclick={run}>{busy ? '5초 연장' : '시작'}</button>
    {:else if name === '승인 대기열'}{#key count}<b class="slide">요청 {count + 1} · 비용 처리</b
            >{/key}
        <div class="row">
            <button disabled={busy} onclick={run}>승인</button><button
                disabled={busy}
                onclick={() => approve(false)}>반려</button
            >
        </div>
        <small>{count ? count + '번 ' + status : '검토 대기'}</small>
    {:else if name === '단계 진행'}<div class="row">
            {#each ['신청', '검토', '완료'] as stage, i (stage)}<button
                    class="change"
                    aria-pressed={i === count}
                    disabled={i > count}
                    onclick={() => (count = i)}>{i < count ? '✓ ' : ''}{stage}</button
                >{/each}
        </div>
        <div class="track">
            <span class="fill" style:width={((count + 1) * 100) / 3 + '%'}></span>
        </div>
        <button onclick={run}>{count === 2 ? '처음으로' : '다음 단계'}</button>
    {:else if name === '정산 상태 변경'}<small>정산 예정 {checked ? '0' : '23,000'}원</small
        >{#key checked}<b class="big enter">사용 가능 {checked ? '23,000' : '0'}원</b>{/key}<button
            onclick={run}>{checked ? '예정으로' : '정산 확정'}</button
        >
    {:else}
        <div class="between">
            <b>퀼트 노트</b>{#if name === '장바구니 담기'}{#key count}<span class="pill pulse"
                        >장바구니 {count}</span
                    >{/key}{/if}
        </div>
        {#if name === '수량 변경'}<div class="row">
                <button disabled={amount === 1} onclick={() => amount--}>−</button>{amount}<button
                    onclick={run}>＋</button
                >
            </div>{/if}
        {#if name === '쿠폰 반영' && checked}<p class="accent enter">할인 −2,000원</p>{/if}
        {#key amount + Number(checked)}<span class="big pulse"
                >{(amount * 12000 - (name === '쿠폰 반영' && checked ? 2000 : 0)).toLocaleString(
                    'ko-KR'
                )}원</span
            >{/key}
        {#if name !== '수량 변경'}<button
                class="primary"
                disabled={busy || (name === '주문 확정 대기' && checked)}
                onclick={run}
                >{name === '쿠폰 반영'
                    ? checked
                        ? '쿠폰 해제'
                        : '쿠폰 적용'
                    : name === '장바구니 담기'
                      ? '담기'
                      : busy
                        ? '결제 확인 중…'
                        : checked
                          ? '주문 완료'
                          : '주문하기'}</button
            >{/if}
    {/if}
</div>
