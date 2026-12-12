<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import photo from '$lib/assets/operator.jpg';
    import { tick } from 'svelte';
    let step = $state(0),
        title = $state('Quilt'),
        offset = 0,
        list = $state<HTMLElement>(undefined!);
    const pages = $derived(
        name === '마법사 이동'
            ? ['이름 입력', '내용 확인', '완료']
            : name === '상하위 드릴다운'
              ? ['홈', '문서', '디자인']
              : ['홈', '커뮤니티', '내 정보']
    );
    async function go(next: number) {
        if (list) offset = list.scrollTop;
        step = next;
        await tick();
        if (list) list.scrollTop = offset;
    }
    export function run() {
        if (name === '딥링크 진입') {
            const dest = list.lastElementChild as HTMLElement;
            dest.focus({ preventScroll: true });
            const from = list.scrollTop;
            player.tween(
                (t) => (list.scrollTop = from + (list.scrollHeight - list.clientHeight - from) * t)
            );
            step = 1;
        } else go((step + 1) % 3);
    }
</script>

<div class="stack paper">
    {#if name === '공유 요소 전환'}
        <button onclick={() => (step = 1 - step)} class="row"
            ><img
                class="change"
                src={photo}
                alt="프로필"
                style:width={step ? '100%' : '54px'}
                style="border-radius:12px;max-height:200px;object-fit:cover"
            />
            {step ? '접기' : '프로필 보기'}</button
        >
    {:else if name === '딥링크 진입'}
        <button onclick={run}>정산 내역으로 이동 ↓</button>
        <div class="scroll" bind:this={list}>
            {#each ['안내', '계정', '알림', '활동', '보관함', '결제', '정산 내역'] as row (row)}<div
                    tabindex="-1"
                    class="line change"
                    class:chosen={step && row === '정산 내역'}
                >
                    {row}
                </div>{/each}
        </div>
    {:else if name === '복귀 전환' || name === '화면 전환'}
        {#if step}<div class="slide stack">
                <button onclick={() => go(0)}>← 목록으로</button><b>보고서 {step}</b>
                <p>이번 주 방문자 {step * 123}명</p>
            </div>
        {:else}<div class="scroll stack enter" bind:this={list}>
                {#each [1, 2, 3, 4, 5, 6, 7, 8, 9] as id (id)}<button onclick={() => go(id)}
                        >보고서 {id} →</button
                    >{/each}
            </div>{/if}
    {:else if name === '페이지 교체'}
        <div class="row">
            {#each [0, 1, 2] as n (n)}<button aria-pressed={n === step} onclick={() => go(n)}
                    >{n + 1}</button
                >{/each}
        </div>
        {#key step}<div class="enter">
                {#each [1, 2, 3] as n (n)}<p class="line">주문 번호 · {step * 3 + n}</p>{/each}
            </div>{/key}
    {:else if name === '동급 화면 전환'}
        <div class="row">
            {#each pages as page, i (page)}<button aria-pressed={step === i} onclick={() => go(i)}
                    >{page}</button
                >{/each}
        </div>
        {#key step}<div class="slide big">
                {['오늘의 소식', '인기 게시물', '계정 설정'][step]}
            </div>{/key}
    {:else}
        <small>{pages.slice(0, step + 1).join(' / ')}</small>
        {#key step}<div class="slide">
                <b>{pages[step]}</b>{#if name === '마법사 이동'}{#if !step}<input
                            aria-label="이름"
                            bind:value={title}
                        />{:else}<p>{title}</p>{/if}{/if}
            </div>{/key}
        <div class="row">
            <button disabled={!step} onclick={() => go(step - 1)}>이전</button><button
                class="primary"
                disabled={!title}
                onclick={run}>{step === 2 ? '처음으로' : '다음'}</button
            >
        </div>
    {/if}
</div>
