<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    let busy = $state(false),
        show = $state(false),
        value = $state(0),
        selected = $state(0),
        result = $state(''),
        stars = $state(0),
        unknown = $state(false);
    const progress = $derived(
        ['진행 애니메이션', '불확정에서 확정으로', '취소와 재시도', '오프라인 복구'].includes(name)
    );
    function advance() {
        if (!busy) return;
        unknown = false;
        value += 10;
        if (value === 100) {
            busy = false;
            result = '동기화 완료';
        } else player.after(320, advance);
    }
    function request(tab: number, ms: number) {
        selected = tab;
        busy = true;
        show = name !== '지연 로더';
        result = '';
        player.after(240, () => (show = true), 'loader');
        player.after(ms, () => {
            player.cancel('loader');
            busy = show = false;
            result = tab ? '새 주문 8건' : '매출 132만원';
        });
    }
    export function run() {
        if (!progress) {
            request(1, 1250);
            return;
        }
        if (busy) {
            busy = false;
            player.cancel();
            result =
                name === '오프라인 복구'
                    ? '오프라인 · 대기 중'
                    : name === '취소와 재시도'
                      ? '전송 취소'
                      : '일시 정지';
            return;
        }
        if (value === 100) value = 0;
        busy = true;
        result = '';
        unknown = name === '불확정에서 확정으로' && !value;
        player.after(unknown ? 1000 : 260, advance);
    }
</script>

<div class="stack paper">
    {#if progress}
        <b>{unknown ? '총 용량 확인 중…' : value + ' / 100 MB'}</b>
        <div class="track">
            {#if unknown}<span class="fill enter" style="width:32%"></span>{:else}<span
                    class="fill"
                    style:width={value + '%'}
                ></span>{/if}
        </div>
        <small role="status">{result || (busy ? '전송 중' : '대기 중')}</small>
        <button onclick={run}
            >{busy
                ? name === '오프라인 복구'
                    ? '연결 끊기'
                    : name === '취소와 재시도'
                      ? '취소'
                      : '정지'
                : result && value < 100
                  ? '다시 연결 및 재개'
                  : '전송 시작'}</button
        >
    {:else}
        {#if name === '비동기 전환' || name === '지연 로더'}<div class="row">
                <button aria-pressed={!selected} onclick={() => request(0, 90)}
                    >{name === '지연 로더' ? '빠른 요청' : '매출'}</button
                ><button aria-pressed={!!selected} onclick={run}
                    >{name === '지연 로더' ? '느린 요청' : '주문'}</button
                >
            </div>{:else}<button onclick={run}>다시 불러오기</button>{/if}
        <div style="min-height:58px">
            {#if busy && show}{#if name === '스켈레톤 교체'}<div class="enter stack">
                        <span class="skeleton"></span><span class="skeleton" style="width:64%"
                        ></span>
                    </div>{:else}<span class="pill enter">조회 중…</span>{/if}
            {:else if !busy}<p class="enter big">{result || '오늘의 요약'}</p>{/if}
        </div>
        {#if name === '부분 갱신'}<button onclick={() => stars++}>즐겨찾기 {stars}</button>{/if}
    {/if}
</div>
