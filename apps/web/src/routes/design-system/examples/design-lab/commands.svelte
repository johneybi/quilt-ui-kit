<script lang="ts">
    import { resolve } from '$app/paths';
    import type { PreviewProps } from './previews';
    import { Avatar } from '$lib/components/ui/avatar';
    import { Input } from '$lib/components/ui/input';
    import { Button } from '$lib/components/ui/button';
    import Star from '@lucide/svelte/icons/star';
    import Flag from '@lucide/svelte/icons/flag';
    import Bookmark from '@lucide/svelte/icons/bookmark';
    import Copy from '@lucide/svelte/icons/copy';
    import Download from '@lucide/svelte/icons/download';
    import More from '@lucide/svelte/icons/ellipsis';
    import Plus from '@lucide/svelte/icons/plus';
    import Bell from '@lucide/svelte/icons/bell';
    import { onDestroy } from 'svelte';
    let { name, variant, contextual }: PreviewProps = $props();
    let open = $state(false);
    let selected = $state(false);
    let message = $state('');
    let text = $state('');
    let tasks = $state<string[]>([]);
    let folder = $state('준비');
    let timer: ReturnType<typeof setTimeout>;
    const link = 'https://example.com/team/quilt';
    const csv = '날짜,매출\n12-01,42000\n12-02,59000';
    const icons = [Star, Flag, Bookmark];
    function stop() {
        clearTimeout(timer);
    }
    onDestroy(stop);
    function add() {
        if (!text.trim()) {
            message = '할 일을 입력하세요';
            return;
        }
        tasks = [...tasks, text.trim()];
        text = '';
        message = '';
    }
    async function copy() {
        try {
            await navigator.clipboard.writeText(link);
            message = '링크를 복사했어요';
        } catch {
            message = '링크를 직접 선택해 복사하세요';
        }
    }
</script>

{#if name === '계정 메뉴' || name === '더보기 메뉴'}
    {@const account = name === '계정 메뉴'}
    <div class="spread">
        {#if contextual}<strong>{account ? '팀 설정' : '기획안.pdf'}</strong>{/if}
        <button
            aria-expanded={open}
            aria-label={account ? '계정 메뉴' : '문서 옵션'}
            onclick={() => (open = !open)}
        >
            {#if variant !== 1}{#if account}<Avatar size="sm" name="민서" />{:else}<More
                        size={20}
                    />{/if}{/if}
            {#if variant !== 0}{account ? '김민서' : '더보기'}{/if}</button
        >
    </div>
    {#if open}
        <div class="sheet">
            {#if account}<strong>김민서</strong>
                <p>minseo@example.com</p>
                <button aria-pressed={selected} onclick={() => (selected = !selected)}
                    >알림 {selected ? '켜짐' : '꺼짐'}</button
                ><a href={resolve('/design-system')}>디자인 시스템</a>
            {:else}
                {#each ['사본 만들기', '보관', '삭제'] as action (action)}
                    {#if action === '삭제'}<hr />{/if}<button
                        class:danger={action === '삭제'}
                        onclick={() => {
                            message = action + ' 완료';
                            open = false;
                        }}>{action}</button
                    >{/each}
            {/if}
        </div>{/if}
{:else if name === '복사 동작'}
    <div class="spread">
        <span class="select-all truncate">{link}</span><button aria-label="링크 복사" onclick={copy}
            >{#if variant !== 1}<Copy size={16} />{/if}{#if variant !== 0}복사{/if}</button
        >
    </div>
    {#if contextual}<small>초대 링크 · 7일간 유효</small>{/if}
{:else if name === '내보내기 동작'}
    {#if contextual}<div class="spread">12월 1일 ~ 2일<output>101,000원</output></div>{/if}
    <a
        class:primary={variant === 0}
        class:outline-btn={variant === 1}
        download="quilt-sales.csv"
        href={'data:text/csv;charset=utf-8,' + encodeURIComponent('\ufeff' + csv)}
        ><Download size={16} />CSV 내보내기</a
    >
{:else if name === '즐겨찾기와 플래그'}
    {@const Icon = icons[variant]}
    <div class="spread">
        <strong>검토 요청</strong><button
            aria-label={['즐겨찾기', '플래그', '북마크'][variant]}
            aria-pressed={selected}
            onclick={() => (selected = !selected)}
            ><Icon size={19} fill={selected ? 'currentColor' : 'none'} /></button
        >
    </div>
    {#if contextual}<p>{selected ? '표시한 메시지 1개' : '표시한 메시지가 없어요'}</p>{/if}
{:else if name === '터치와 대체 이동'}
    <div class={variant === 1 ? 'sheet' : 'spread'}>
        <button
            class="select-none"
            onpointerdown={() => {
                stop();
                timer = setTimeout(() => (open = true), 500);
            }}
            onpointerup={stop}
            onpointercancel={stop}
            onpointerleave={stop}
            onclick={() => (open = true)}>리뷰 요청 · {folder}</button
        >
        <button aria-expanded={open} onclick={() => (open = !open)}>이동</button>
    </div>
    {#if open}<div class="choices">
            {#each ['준비', '진행', '완료'] as stage (stage)}<button
                    aria-pressed={folder === stage}
                    onclick={() => {
                        folder = stage;
                        open = false;
                    }}>{stage}</button
                >{/each}
        </div>{/if}
    {#if contextual}<small>항목을 길게 누르거나 이동을 선택하세요.</small>{/if}
{:else if name === '인라인 빠른 추가'}
    <form
        class="flex items-center gap-2"
        onsubmit={(e) => {
            e.preventDefault();
            add();
        }}
    >
        <Input aria-label="새 할 일" placeholder="새 할 일" bind:value={text} maxlength={60} />
        <Button type="submit" variant={variant === 0 ? 'brand' : 'ghost'} aria-label="할 일 추가"
            >{#if variant === 1}<Plus />{:else}추가{/if}</Button
        >
    </form>
    {#if contextual}<p>자료 조사</p>{/if}
    {#each tasks as task, i (i)}<div class="spread">
            {task}<button onclick={() => tasks.splice(i, 1)}>삭제</button>
        </div>{/each}
{:else if name === '전체 행과 내부 버튼'}
    <div class={variant === 1 ? 'sheet' : 'stack'}>
        <div class="row">
            <button class="grow justify-start" aria-expanded={open} onclick={() => (open = !open)}
                >활동 알림 {open ? '−' : '+'}</button
            >
            <button
                aria-label="알림 받기"
                aria-pressed={selected}
                onclick={() => (selected = !selected)}><Bell size={18} /></button
            >
        </div>
        {#if open}<p>댓글과 공감이 등록되면 알려 드려요.</p>{/if}
        {#if contextual}<small>{selected ? '알림을 받고 있어요' : '알림이 꺼져 있어요'}</small>{/if}
    </div>
{/if}
{#if message}<p role="status">{message}</p>{/if}
