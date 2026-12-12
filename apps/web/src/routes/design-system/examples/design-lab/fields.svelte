<script lang="ts">
    import type { PreviewProps } from './previews';
    import { Textarea } from '$lib/components/ui/textarea';
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import Check from '@lucide/svelte/icons/check';
    import Heart from '@lucide/svelte/icons/heart';
    import Star from '@lucide/svelte/icons/star';
    import Volume2 from '@lucide/svelte/icons/volume-2';
    import { demoPosts } from '$lib/components/design-system/demo-data';
    let { name, variant, contextual }: PreviewProps = $props();
    const id = $props.id();
    let text = $state('');
    let volume = $state(60);
    let sort = $state('latest');
    let enabled = $state(true);
    let rating = $state(4);
    let hover = $state(0);
    const posts = $derived(
        demoPosts
            .slice(0, 8)
            .sort((a, b) =>
                sort === 'popular'
                    ? b.likes - a.likes
                    : sort === 'comments'
                      ? b.comments - a.comments
                      : b.createdAt.localeCompare(a.createdAt)
            )
            .slice(0, 4)
    );
</script>

<div class="fields" data-v={variant}>
    {#if name === '여러 줄 입력'}
        <label class="grid gap-2"
            ><span>댓글</span>
            <Textarea
                bind:value={text}
                maxlength={240}
                rows={3}
                placeholder="의견을 남겨 주세요"
                class={[
                    'resize-none rounded-xl',
                    'growing min-h-20 rounded-xl',
                    'bg-muted rounded-xl border-transparent'
                ][variant]}
            />
        </label>
        <div class="row">
            <small>{text.length} / 240</small>
            {#if contextual}<button class="send" disabled={!text.trim()} onclick={() => (text = '')}
                    >등록</button
                >{/if}
        </div>
    {:else if name === '선택 상자'}
        <label class="choice" class:compact={variant === 2}>
            <select aria-label="게시글 정렬" bind:value={sort}>
                <option value="latest">최신순</option><option value="popular">공감순</option><option
                    value="comments">댓글순</option
                >
            </select>
            <ChevronDown size={16} />
        </label>
        {#if contextual}
            <ol>
                {#each posts as post (post.id)}<li class="row">
                        <span class="truncate">{post.title}</span><small
                            >{sort === 'comments'
                                ? '댓글 ' + post.comments
                                : '공감 ' + post.likes}</small
                        >
                    </li>{/each}
            </ol>
        {/if}
    {:else if name === '슬라이더'}
        <div class="row">
            <label for={id} class="flex items-center gap-2"><Volume2 size={17} />음량</label><output
                for={id}>{volume}%</output
            >
        </div>
        <input
            {id}
            type="range"
            min="0"
            max="100"
            step={variant === 1 ? 10 : 1}
            bind:value={volume}
            style:--amount={volume + '%'}
        />
        {#if contextual}<small>{volume === 0 ? '무음' : '알림음 · 맑은 종소리'}</small>{/if}
    {:else if name === '체크박스'}
        <label class="check" class:tile={variant === 2}>
            <input type="checkbox" bind:checked={enabled} />
            <span class="box"><Check size={15} strokeWidth={3} /></span><span class="caption"
                >시안 검토하기</span
            >
        </label>
        {#if contextual}<small>{enabled ? '완료' : '진행 중'} · 오늘 오후 4시까지</small>{/if}
    {:else if name === '스위치'}
        <button
            class="row toggle"
            role="switch"
            aria-checked={enabled}
            onclick={() => (enabled = !enabled)}
        >
            <span>댓글 알림</span><span class="track"
                ><span class="thumb"
                    >{#if variant === 2 && enabled}<Check size={13} strokeWidth={3} />{/if}</span
                ></span
            ></button
        >
        {#if contextual}<small>새 댓글 알림이 {enabled ? '켜졌어요' : '꺼졌어요'}.</small>{/if}
    {:else if name === '별점 입력'}
        {@const Shape = variant === 1 ? Heart : Star}
        {#if contextual}<span>상품은 어떠셨나요?</span>{/if}
        <fieldset onpointerleave={() => (hover = 0)}>
            <legend class="sr-only">평점</legend>
            {#each [1, 2, 3, 4, 5] as n (n)}
                <label
                    class="score"
                    class:lit={n <= (hover || rating)}
                    onpointerenter={() => (hover = n)}
                >
                    <input
                        type="radio"
                        name={id}
                        value={n}
                        aria-label={n + '점'}
                        bind:group={rating}
                    />
                    {#if variant === 2}{n}{:else}<Shape
                            size={25}
                            fill="currentColor"
                            strokeWidth={1.4}
                        />{/if}
                </label>
            {/each}
        </fieldset>
        <output>{rating} / 5</output>
    {/if}
</div>

<style>
    .fields {
        display: grid;
        gap: 12px;
        width: min(100%, 290px);
        font-size: 14px;
        font-weight: 550;
        grid-template-columns: minmax(0, 1fr);
    }
    .row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
    }
    small {
        color: var(--muted-foreground);
        font-size: 12px;
        white-space: nowrap;
    }
    li {
        padding: 10px 0;
        border-top: 1px solid var(--line);
        font-size: 13px;
    }
    .fields :global(.growing) {
        field-sizing: content;
        max-height: 180px;
    }
    .send {
        background: var(--ink-blue);
        color: var(--background);
        padding: 7px 14px;
        border-radius: 9px;
    }
    .send:disabled {
        opacity: 0.45;
    }
    .choice {
        position: relative;
        display: flex;
        align-items: center;
    }
    .choice :global(svg) {
        position: absolute;
        right: 14px;
        pointer-events: none;
        color: var(--muted-foreground);
    }
    select {
        appearance: none;
        border-radius: 11px;
        background: var(--surface-solid);
        box-shadow: inset 0 0 0 1px var(--line);
        width: 100%;
        padding: 12px 40px 12px 15px;
        cursor: pointer;
    }
    [data-v='1'] select {
        background: var(--wash);
        color: var(--ink-blue);
        box-shadow: none;
    }
    option {
        background: var(--background);
        color: var(--foreground);
    }
    .compact {
        justify-self: center;
    }
    .compact select {
        font-size: 13px;
        padding-block: 8px;
        border-radius: 30px;
    }
    output {
        color: var(--ink-blue);
        font-variant-numeric: tabular-nums;
        text-align: center;
    }
    input[type='range'] {
        appearance: none;
        cursor: pointer;
        width: 100%;
        height: 26px;
        background: transparent;
        --height: 6px;
    }
    [data-v='2'] input {
        --height: 12px;
    }
    input::-webkit-slider-runnable-track {
        height: var(--height);
        border-radius: 10px;
        background: linear-gradient(90deg, var(--blue) var(--amount), var(--line) var(--amount));
    }
    input::-webkit-slider-thumb {
        appearance: none;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: white;
        border: 2px solid var(--blue);
        margin-top: calc(var(--height) / 2 - 10px);
        box-shadow: 0 2px 6px #17284326;
    }
    input::-moz-range-track {
        height: var(--height);
        border-radius: 10px;
        background: linear-gradient(90deg, var(--blue) var(--amount), var(--line) var(--amount));
    }
    .check,
    .box,
    .thumb,
    .score,
    fieldset {
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .check,
    .score {
        cursor: pointer;
        position: relative;
        gap: 10px;
    }
    .check {
        min-height: 42px;
        justify-content: start;
    }
    .check input,
    .score input {
        position: absolute;
        opacity: 0;
        inset: 0;
        width: 100%;
        height: 100%;
        cursor: pointer;
    }
    .box {
        border-radius: 6px;
        width: 21px;
        height: 21px;
        border: 1.5px solid var(--muted-foreground);
        color: transparent;
    }
    [data-v='1'] .box {
        border-radius: 50%;
    }
    .check input:checked + .box,
    .toggle[aria-checked='true'] .track {
        background: var(--blue);
        color: white;
        border-color: transparent;
    }
    .tile {
        padding: 12px;
        border-radius: 12px;
        box-shadow: inset 0 0 0 1px var(--line);
    }
    .tile:has(:checked) {
        background: var(--wash);
    }
    .toggle {
        min-height: 44px;
    }
    .track {
        --size: 22px;
        width: calc(var(--size) * 1.9 + 6px);
        padding: 3px;
        background: color-mix(in srgb, var(--foreground) 23%, transparent);
        border-radius: 30px;
        transition: background 0.18s;
    }
    [data-v='1'] .track {
        --size: 17px;
    }
    .thumb {
        width: var(--size);
        height: var(--size);
        background: white;
        color: var(--blue);
        border-radius: 50%;
        box-shadow: 0 1px 4px #17284326;
        transition: transform 0.2s;
    }
    [aria-checked='true'] .thumb {
        transform: translateX(90%);
    }
    .score {
        width: 40px;
        height: 40px;
        color: color-mix(in srgb, var(--foreground) 18%, transparent);
        transition: color 0.15s;
    }
    .score.lit {
        color: #efa928;
    }
    [data-v='1'] .lit {
        color: #ed6580;
    }
    [data-v='2'] .score {
        background: var(--line);
        margin: 2px;
        border-radius: 9px;
        color: var(--foreground);
    }
    [data-v='2'] .lit {
        background: var(--blue);
        color: white;
    }
    .score:has(:focus-visible),
    .check:has(:focus-visible) .box,
    select:focus-visible,
    input[type='range']:focus-visible {
        outline: 2px solid var(--blue);
        outline-offset: 3px;
    }
    @media (prefers-reduced-motion: reduce) {
        .thumb,
        .track,
        .score {
            transition: none;
        }
    }
</style>
