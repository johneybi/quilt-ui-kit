<script lang="ts">
    import type { PreviewProps } from './previews';
    import { Avatar } from '$lib/components/ui/avatar';
    import { Badge } from '$lib/components/ui/badge';
    import File from '@lucide/svelte/icons/file-text';
    import Left from '@lucide/svelte/icons/chevron-left';
    import Right from '@lucide/svelte/icons/chevron-right';
    let { name, variant, contextual }: PreviewProps = $props();
    let selected = $state(0);
    let expanded = $state(false);
    let offset = $state(0);
    let sort = $state('최신순');
    const members = ['민서', '지호', '유진', '수현', '다온'];
    const tags = ['디자인', '모바일', '타이포그래피', '컴포넌트', '컬러'];
    const orders = [
        { title: '노트', amount: 12000 },
        { title: '펜', amount: 3500 },
        { title: '스티커', amount: 6000 },
        { title: '커버', amount: 9000 }
    ];
    const sorted = $derived(
        [...orders].sort((a, b) =>
            sort === '이름순'
                ? a.title.localeCompare(b.title, 'ko')
                : sort === '금액순'
                  ? b.amount - a.amount
                  : 0
        )
    );
    const unit = $derived(['주', '월', '년'][variant]);
    const period = $derived.by(() => {
        const start = new Date(
            2026 + (variant === 2 ? offset : 0),
            11 + (variant === 1 ? offset : 0),
            variant === 0 ? 7 + offset * 7 : 1
        );
        return (
            start.getFullYear() +
            '년' +
            (variant < 2 ? ' ' + (start.getMonth() + 1) + '월' : '') +
            (variant === 0 ? ' ' + start.getDate() + '일 주간' : '')
        );
    });
    const tasks = ['일정 확정', '문구 검토', '시안 공유'];
</script>

{#snippet items(limit: number)}
    <div>
        {#each sorted.slice(0, limit) as order (order.title)}
            <div class="row">
                <span>{order.title}</span><strong>{order.amount.toLocaleString('ko-KR')}원</strong>
            </div>
        {/each}
    </div>
{/snippet}
{#if name === '필터 칩 묶음'}
    <div class="choices" class:pills={variant === 0}>
        {#each ['전체', '진행 중', '완료'] as label, i (label)}
            <button aria-pressed={selected === i} onclick={() => (selected = i)}
                >{label} {[3, 2, 1][i]}</button
            >{/each}
    </div>
    {#if contextual}{#each tasks.filter((_, i) => !selected || (i === 2 ? 2 : 1) === selected) as task (task)}<p
            >
                {task}
            </p>{/each}{/if}
{:else if name === '기간 탐색'}
    <div class="spread">
        <button aria-label={'이전 ' + unit} onclick={() => offset--}><Left size={16} /></button
        ><strong>{period}</strong><button aria-label={'다음 ' + unit} onclick={() => offset++}
            ><Right size={16} /></button
        >
    </div>
    <button onclick={() => (offset = 0)}>이번 {unit}</button>
    {#if contextual}<output>방문 {100 + (Math.abs(17 * offset + variant) % 100)}회</output>{/if}
{:else if name === '정렬 메뉴'}
    <div class="spread">
        <strong>주문 4건</strong><select aria-label="정렬 기준" bind:value={sort}
            ><option>최신순</option><option>이름순</option><option>금액순</option></select
        >
    </div>
    {@render items(contextual ? 4 : 2)}
{:else if name === '목록 헤더와 푸터'}
    <div class={variant === 1 ? 'sheet' : 'stack'}>
        <div class="spread"><strong>주문 내역</strong><small>총 4건</small></div>
        {@render items(expanded ? 4 : contextual ? 2 : 1)}
        <button onclick={() => (expanded = !expanded)}>{expanded ? '접기' : '모두 보기'}</button>
    </div>
{:else if name === '슬롯형 목록 행' || name === '복합 셀'}
    <div class={variant === 1 ? 'sheet' : ''}>
        {#each members.slice(0, contextual ? 3 : 1) as member, i (member)}
            <div class="row">
                {#if name === '복합 셀'}<Avatar name={member} size={variant === 2 ? 'sm' : 'md'} />
                    <div class="grow">
                        <strong>{member}</strong>
                        <p>디자인 팀</p>
                    </div>
                    <Badge data-tag variant={i ? 'secondary' : 'success'}
                        >{i ? '확인 중' : '참여 중'}</Badge
                    >
                {:else}<File size={19} />
                    <div class="grow">
                        <strong>리포트 {i + 1}.pdf</strong>
                        <p>{member} · 어제</p>
                    </div>
                    <output>{i + 1}.2 MB</output>{/if}
            </div>
        {/each}
    </div>
{:else if name === '키와 값 행'}
    <dl>
        {#each [['결제 방법', '카드 일시불'], ['승인 번호', 'QL-2026-003091'], ['금액', '30,500원']].slice(0, contextual ? 3 : 2) as pair (pair[0])}
            <div class={variant === 1 ? 'stack py-2' : 'row'}>
                <dt class="muted">{pair[0]}</dt>
                <dd><strong>{pair[1]}</strong></dd>
            </div>{/each}
    </dl>
{:else if name === '표 요약 영역'}
    {#if contextual}{@render items(4)}{/if}
    <div class={variant === 1 ? 'sheet' : 'row'}>
        <strong>총 {orders.length}건</strong><output
            >{orders.reduce((sum, item) => sum + item.amount, 0).toLocaleString('ko-KR')}원</output
        >
    </div>
{:else if name === '보기 전환'}
    {@const grid = variant === 1 ? !expanded : expanded}
    <div class="choices">
        <button aria-pressed={!grid} onclick={() => (expanded = variant === 1)}>목록</button><button
            aria-pressed={grid}
            onclick={() => (expanded = variant !== 1)}>보드</button
        >
    </div>
    <div class="stack" class:board={grid}>
        {#each tasks as task, i (task)}<div class="sheet">
                <strong>{task}</strong>{#if contextual}<p>{members[i]}</p>{/if}
            </div>{/each}
    </div>
{:else if name === '필터 결과 없음'}
    {#if !expanded}<div class={variant === 1 ? 'sheet' : 'stack'}>
            <strong>조건에 맞는 주문이 없어요</strong>{#if contextual}<small
                    >어제 · 취소된 주문</small
                >{/if}
            <button onclick={() => (expanded = true)}>조건 지우기</button>
        </div>{:else}{@render items(3)}<button onclick={() => (expanded = false)}>필터 적용</button
        >{/if}
{:else if name === '아바타 스택'}
    <div class="center" class:overlap={variant !== 1}>
        {#each members.slice(0, expanded ? 5 : 3) as member (member)}
            <span title={member} role="img" aria-label={member}
                ><Avatar
                    name={member}
                    size={variant === 2 ? 'sm' : 'md'}
                    class="ring-background ring-2"
                /></span
            >{/each}
        <button aria-expanded={expanded} onclick={() => (expanded = !expanded)}
            >{expanded ? '접기' : '+2'}</button
        >
    </div>
    {#if contextual || expanded}<p>{members.slice(0, expanded ? 5 : 3).join(' · ')}</p>{/if}
{:else if name === '키워드 배지 묶음'}
    <div class="cluster">
        {#each tags.slice(0, expanded || variant === 1 ? 5 : 3) as tag (tag)}
            <Badge data-tag variant={variant === 2 ? 'outline' : 'info'}>{tag}</Badge>{/each}
        {#if variant !== 1}<button onclick={() => (expanded = !expanded)}
                >{expanded ? '접기' : '+2'}</button
            >{/if}
    </div>
    {#if contextual}<small>키워드 5개</small>{/if}
{/if}

<style>
    .pills button {
        border-radius: 24px;
        border: 1px solid var(--line);
    }
    .stack.board {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .overlap span + span {
        margin-left: -19px;
    }
</style>
