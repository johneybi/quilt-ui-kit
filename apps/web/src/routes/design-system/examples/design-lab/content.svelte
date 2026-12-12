<script lang="ts">
    import type { PreviewProps } from './previews';
    import { Avatar } from '$lib/components/ui/avatar';
    import { Badge } from '$lib/components/ui/badge';
    import { Textarea } from '$lib/components/ui/textarea';
    import { demoPosts } from '$lib/components/design-system/demo-data';
    import photo from '$lib/assets/operator.jpg';
    import Heart from '@lucide/svelte/icons/heart';
    import Image from '@lucide/svelte/icons/image';
    import Star from '@lucide/svelte/icons/star';
    let { name, variant, contextual }: PreviewProps = $props();
    let expanded = $state(false);
    let editing = $state(false);
    let text = $state('');
    let saved = $state('');
    let index = $state(0);
    let paused = $state(false);
    const headlines = [
        '아이콘 라이브러리를 공개했어요',
        '새로운 디자인 가이드가 도착했어요',
        '이번 주 인기 글을 만나보세요'
    ];
    const memo = '주문 전에 샘플을 먼저 받고 싶어 하세요.';
    const initial = $derived(name === '메모 블록' ? memo : '');
    const action = $derived(
        name === '메모 블록' ? '메모 수정' : name === '답글 작성' ? '답글 작성' : '답변 작성'
    );
    $effect(() => {
        if (
            name !== '헤드라인 순환' ||
            paused ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        )
            return;
        const timer = setInterval(() => (index = (index + 1) % headlines.length), 4000);
        return () => clearInterval(timer);
    });
</script>

{#if name === '이미지 카드'}
    <article class="sheet" class:horizontal={variant === 2}>
        <img class:square={variant === 1} src={photo} alt="프로필 예시" />
        <div>
            <strong>팀을 소개합니다</strong>{#if contextual}<p>QUILT · 12월 4일</p>{/if}
        </div>
    </article>
{:else if name === '단락과 장문'}
    {#if contextual}<h4>팀에 참여하기</h4>{/if}
    {#if variant === 2}<ol class="list-decimal pl-5">
            <li>초대 메일을 열어 주세요.</li>
            <li>팀에 참여한 뒤 프로필을 등록하세요.</li>
        </ol>
    {:else}<p class:quote={variant === 1}>
            초대 메일에서 팀에 참여할 수 있어요. 참여한 뒤에는 프로필을 등록하고 동료에게 나를
            소개해 보세요.
        </p>{/if}
    <button onclick={() => (expanded = !expanded)}>{expanded ? '접기' : '자세히 보기'}</button
    >{#if expanded}<p>초대가 만료됐다면 팀 관리자에게 새 링크를 요청하세요.</p>{/if}
{:else if name === '말풍선'}
    {#if contextual}<small>민서 · 오후 2시</small>{/if}
    <div class="bubble" class:tail={variant === 1}>시안 검토해 보셨나요?</div>
    <div class="bubble mine" class:tail={variant === 1}>네, 의견 남겼어요.</div>
{:else if name === '메시지 미리보기' || name === '고객 프로필'}
    {@const profile = name === '고객 프로필'}
    <div class={variant === 1 ? 'sheet' : 'stack'}>
        <div class={profile && variant === 1 ? 'stack' : 'row'}>
            <Avatar name="민서" src={photo} size={variant === 2 ? 'sm' : 'md'} />
            <div class="grow">
                <strong>김민서</strong>
                <p>{profile ? 'QUILT · 기획팀' : '새 시안을 공유했어요'}</p>
            </div>
            {#if !profile}<small>14:35</small>{/if}
        </div>
        <button aria-expanded={expanded} onclick={() => (expanded = !expanded)}
            >{expanded ? '접기' : profile ? '연락처' : '읽지 않음 · 열기'}</button
        >
        {#if expanded}<p>
                {profile ? 'minseo@example.com' : '이번 주 금요일까지 검토 부탁드려요.'}
            </p>{/if}
        {#if contextual}<small>{profile ? '담당자 유진 · 오늘 상담' : '프로젝트 알림'}</small>{/if}
    </div>
{:else if name === '메모 블록' || name === '리뷰 항목' || name === '답글 작성' || name === '공개 답변 작성'}
    {@const review = name === '리뷰 항목' || name === '공개 답변 작성'}
    <div class={variant === 1 ? 'sheet' : 'stack'}>
        {#if review}
            <div class="spread">
                <strong>민서</strong><span class="flex text-amber-500" role="img" aria-label="5점"
                    >{#each [1, 2, 3, 4, 5] as star (star)}<Star
                            size={14}
                            fill="currentColor"
                        />{/each}</span
                >
            </div>
            <p>포장이 꼼꼼해요. 다음에도 구매할게요.</p>
        {:else if name === '답글 작성'}<strong>@유진 님에게</strong>
        {:else}<strong>상담 메모</strong>{/if}
        {#if contextual}<small>12월 3일 · {review ? '스토어 후기' : '민서'}</small>{/if}
        {#if editing || (!saved && name === '답글 작성' && !expanded)}
            <Textarea aria-label={action} bind:value={text} placeholder="내용을 입력하세요" />
            <div class="spread">
                <button
                    onclick={() => {
                        editing = false;
                        expanded = true;
                        text = '';
                    }}>취소</button
                >
                <button
                    class="primary"
                    disabled={!text.trim()}
                    onclick={() => {
                        saved = text.trim();
                        editing = false;
                        text = '';
                    }}>{review ? '게시' : '저장'}</button
                >
            </div>
        {:else}
            {#if saved || initial}<p class="whitespace-pre-wrap">{saved || initial}</p>{/if}
            <div class="cluster">
                <button
                    onclick={() => {
                        editing = true;
                        text = saved || initial;
                    }}>{saved ? '수정' : action}</button
                >
                {#if saved && review}<button class="danger" onclick={() => (saved = '')}
                        >답변 삭제</button
                    >{/if}
            </div>
        {/if}
    </div>
{:else if name === '추천 수 행' || name === '게시글 보조 표시'}
    <div class={variant === 1 ? 'sheet' : ''}>
        {#each demoPosts.slice(1, contextual ? 4 : 2) as post (post.id)}
            <div class="row">
                {#if name === '추천 수 행'}<Badge data-tag variant="info">{post.likes}</Badge
                    >{:else}<Badge data-tag variant="success">새 글</Badge>{/if}
                <a href={post.href} class="truncate">{post.title}</a>
                {#if name === '게시글 보조 표시'}<Image size={16} /><output>{post.comments}</output
                    >{/if}
            </div>
        {/each}
    </div>
{:else if name === '헤드라인 순환'}
    <div class={variant === 1 ? 'sheet' : 'stack'}>
        <strong>{headlines[index]}</strong>
        <div class="spread">
            <small>{index + 1} / 3</small>
            <button aria-pressed={paused} onclick={() => (paused = !paused)}
                >{paused ? '재생' : '일시 정지'}</button
            >
            <button onclick={() => (index = (index + 1) % 3)}>다음</button>
        </div>
    </div>
    {#if contextual}<small>커뮤니티 소식</small>{/if}
{:else if name === '삭제 댓글 자리'}
    <div class={variant === 1 ? 'sheet' : 'stack'}>
        <p>삭제된 댓글입니다.</p>
        <button onclick={() => (expanded = !expanded)}>{expanded ? '접기' : '답글 1개'}</button>
        {#if expanded || contextual}<div class="quote">민서 · 확인했어요.</div>{/if}
    </div>
{:else if name === '댓글 반응'}
    {#if contextual}<p>다음 업데이트도 기대할게요.</p>{/if}
    <div class="center">
        <button
            class:tint={variant === 1}
            aria-label="댓글 공감"
            aria-pressed={expanded}
            onclick={() => (expanded = !expanded)}
        >
            {#if variant === 2}공감{:else}<Heart
                    size={18}
                    fill={expanded ? 'currentColor' : 'none'}
                />{/if}</button
        >
        <output>{expanded ? 13 : 12}</output>
    </div>
{/if}

<style>
    img {
        width: 100%;
        aspect-ratio: 16/9;
        object-fit: cover;
        border-radius: 10px;
    }
    .square {
        aspect-ratio: 1;
    }
    .sheet.horizontal {
        grid-template-columns: 35% 1fr;
        align-items: center;
    }
    .quote {
        border-left: 3px solid var(--blue);
        padding-left: 14px;
    }
    .bubble {
        justify-self: start;
        max-width: 85%;
        background: var(--surface-solid);
        border-radius: var(--edge);
        padding: var(--gap);
        box-shadow: 0 0 0 1px var(--line);
    }
    .mine {
        justify-self: end;
        color: var(--ink-blue);
        background: var(--wash);
    }
    .tail {
        border-top-left-radius: 2px;
    }
    .mine.tail {
        border-top-right-radius: 2px;
        border-top-left-radius: var(--edge);
    }
    .row a {
        display: block;
        padding: 5px 0;
        color: var(--foreground);
        flex: 1;
    }
</style>
