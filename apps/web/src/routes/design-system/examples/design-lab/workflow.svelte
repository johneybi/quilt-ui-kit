<script lang="ts">
    import type { PreviewProps } from './previews';
    import { Avatar } from '$lib/components/ui/avatar';
    import { Badge } from '$lib/components/ui/badge';
    import Download from '@lucide/svelte/icons/download';
    import File from '@lucide/svelte/icons/file-text';
    let { name, variant, contextual }: PreviewProps = $props();
    let open = $state(false);
    let done = $state(false);
    let selected = $state('');
    let read = $state(true);
    const deal = 'QUILT 공급 계약';
    function move(status: string) {
        selected = status;
    }
</script>

<div class={variant === 1 ? 'sheet' : 'stack'}>
    {#if name === '영업 기회 카드'}
        <div class="spread"><strong>{deal}</strong><Avatar name="유진" size="sm" /></div>
        <strong class="money">4,800,000원</strong>
        <p>연간 사용권 · 20명</p>
        <button aria-expanded={open} onclick={() => (open = !open)}
            >하위 작업 {done ? 1 : 0}/1</button
        >
        {#if open}<label class="cluster"
                ><input type="checkbox" bind:checked={done} />견적서 발송</label
            >{/if}
        {#if contextual}<small>유진 · 협상 중</small>{/if}
    {:else if name === '상실 처리 영역'}
        <button
            class="outline-btn"
            draggable="true"
            ondragstart={(e) => e.dataTransfer?.setData('text/plain', deal)}
            onclick={() => (open = !open)}
            aria-expanded={open}>{deal}</button
        >
        {#if open || contextual}<p>아래로 끌거나 단계를 선택하세요.</p>{/if}
        <div class="choices">
            {#each ['협상', '계약', '상실'] as status (status)}
                <button
                    aria-pressed={selected === status}
                    class:danger={status === '상실'}
                    ondragover={(e) => e.preventDefault()}
                    ondrop={(e) => {
                        e.preventDefault();
                        if (e.dataTransfer?.getData('text/plain') === deal) move(status);
                    }}
                    onclick={() => move(status)}>{status}</button
                >
            {/each}
        </div>
        {#if selected}<output>{selected} 단계로 이동했어요</output>{/if}
    {:else if name === '보관함 이동'}
        <div class="spread">
            <strong>미팅 일정</strong><Badge data-tag variant="info"
                >{done ? '보관함' : '받은 편지함'}</Badge
            >
        </div>
        {#if contextual}<p>민서 · 금요일 오후 2시</p>{/if}
        <div class="cluster">
            <button onclick={() => (done = !done)}>{done ? '받은 편지함으로' : '보관'}</button>
            <button onclick={() => (read = !read)}>{read ? '읽지 않음으로' : '읽음으로'}</button>
        </div>
        <small>{read ? '읽음' : '읽지 않음'}</small>
    {:else if name === '문서 만족도'}
        <strong>이 문서가 도움이 됐나요?</strong>
        <div class="choices">
            {#each ['네', '아니요'] as choice (choice)}<button
                    aria-pressed={selected === choice}
                    onclick={() => (selected = choice)}>{choice}</button
                >{/each}
        </div>
        {#if selected}<p role="status">
                {selected === '네'
                    ? '의견을 남겨 주셔서 감사합니다.'
                    : '더 이해하기 쉽게 개선할게요.'}
            </p>{:else if contextual}<small>설정 가이드 · 알림 관리</small>{/if}
    {:else if name === '파일 명령'}
        <div class="cluster"><File size={18} /><strong>notes.txt</strong></div>
        {#if done}<p role="status">파일을 찾을 수 없어요.</p>
            <button onclick={() => (done = false)}>복원</button>
        {:else if open}<strong>파일을 삭제할까요?</strong>
            <div class="cluster">
                <button onclick={() => (open = false)}>취소</button><button
                    class="danger"
                    onclick={() => {
                        done = true;
                        open = false;
                    }}>삭제 확인</button
                >
            </div>
        {:else}<div class="cluster">
                <a download="notes.txt" href="data:text/plain;charset=utf-8,QUILT%20Design%20Lab"
                    ><Download size={16} />다운로드</a
                ><button class="danger" onclick={() => (open = true)}>삭제</button>
            </div>{/if}
        {#if contextual}<small>팀 파일 · 민서</small>{/if}
    {:else if name === '스토어 정산 요약'}
        <div class="spread">
            <strong>12월 10일 정산 예정</strong><Badge data-tag variant="success">예정</Badge>
        </div>
        <strong class="money">1,152,000원</strong>
        {#if contextual}<small>11월 1일 ~ 30일 · 86건</small>{/if}
        <button aria-expanded={open} onclick={() => (open = !open)}
            >{open ? '접기' : '상세 보기'}</button
        >
        {#if open}<div>
                <div class="row">매출<output>1,200,000원</output></div>
                <div class="row">수수료<output>−48,000원</output></div>
            </div>{/if}
    {/if}
</div>
