<script lang="ts">
    import type { PreviewProps } from './previews';
    import { Avatar } from '$lib/components/ui/avatar';
    import { Badge } from '$lib/components/ui/badge';
    import picture from '$lib/assets/operator.jpg';
    import emblem from '$lib/assets/emblem.svg';
    let { name, variant, contextual }: PreviewProps = $props();
    let online = $state(true);
    let zoom = $state(false);
    let stage = $state(0);
    const states = ['진행 중', '검토 중', '완료'];
    const roles = ['작성자', '운영진', '신규'];
</script>

<div class="identity" data-v={variant}>
    {#if name === '이미지 프레임'}
        <button
            class="frame"
            aria-label="사진 확대"
            aria-pressed={zoom}
            onclick={() => (zoom = !zoom)}><img src={picture} alt="프로필 미리보기" /></button
        >
        {#if contextual}<small>사진을 눌러 확대하거나 축소하세요.</small>{/if}
    {:else if name === '아바타'}
        {#each ['sm', 'md', 'lg'] as size, i (size)}
            <div class="person">
                <Avatar
                    name={['유진', '지호', '민서'][i]}
                    src={variant === 1 ? undefined : picture}
                    size={size as 'sm' | 'md' | 'lg'}
                    class={variant === 2 ? 'rounded-xl' : ''}
                />
                {#if contextual}<span>{['유진', '지호', '민서'][i]}</span>{/if}
            </div>
        {/each}
    {:else if name === '온라인 상태'}
        <button
            class="presence"
            aria-label="온라인 상태"
            aria-pressed={online}
            onclick={() => (online = !online)}
        >
            <span class="portrait"
                ><Avatar name="민서" src={picture} />{#if variant === 0}<span class="indicator"
                    ></span>{/if}</span
            >
            {#if contextual}민서{/if}
            <span class="status" class:sr-only={variant === 0 && !contextual}
                >{online ? '온라인' : '오프라인'}</span
            >
        </button>
    {:else if name === '조직 마크'}
        <div class="mark" aria-label="QUILT" role="img">
            {#if variant === 2}<strong>Q</strong>{:else}<img src={emblem} alt="" />{/if}
        </div>
        {#if contextual}<div><strong>QUILT</strong><small>디자인 팀 · 8명</small></div>{/if}
    {:else if name === '배지'}
        {#each roles as role, i (role)}
            <div class="person">
                {#if contextual}{['민서', '지호', '유진'][i]}{/if}
                <Badge
                    variant={variant === 0
                        ? (['info', 'brand', 'success'] as const)[i]
                        : variant === 1
                          ? 'outline'
                          : 'default'}
                    data-role={i}>{role}</Badge
                >
            </div>
        {/each}
    {:else if name === '상태 필과 태그'}
        {#if contextual}<span>디자인 가이드 작성</span>{/if}
        <button
            class="pill"
            data-state={stage}
            onclick={() => (stage = (stage + 1) % states.length)}
        >
            {#if variant === 0}<span class="pin"></span>{/if}<span aria-live="polite"
                >{states[stage]}</span
            >
        </button>
    {:else if name === '강조 영역'}
        <p>
            {#if contextual}신청하신 자료는
            {/if}<mark>오늘 오후 6시</mark>까지 {contextual ? '내려받을 수 있어요.' : '다운로드'}
        </p>
    {/if}
</div>

<style>
    .identity,
    .person,
    .presence,
    .pill,
    .mark {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        flex-wrap: wrap;
        font-size: 14px;
        font-weight: 550;
    }
    .identity {
        gap: 16px;
        max-width: 100%;
    }
    small {
        display: block;
        color: var(--muted-foreground);
        font-size: 12px;
        margin-top: 3px;
    }
    .frame {
        width: min(100%, 144px);
        aspect-ratio: 1;
        overflow: hidden;
        border-radius: 20px;
        cursor: zoom-in;
    }
    [data-v='1'] .frame {
        width: min(100%, 260px);
        aspect-ratio: 16/9;
    }
    [data-v='2'] .frame {
        border-radius: 50%;
    }
    .frame img {
        object-fit: cover;
        width: 100%;
        height: 100%;
        transition: transform 0.32s;
    }
    .frame[aria-pressed='true'] {
        cursor: zoom-out;
    }
    .frame[aria-pressed='true'] img {
        transform: scale(1.45);
    }
    .portrait {
        position: relative;
        display: flex;
    }
    .indicator {
        position: absolute;
        right: 0;
        bottom: 1px;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        box-shadow: 0 0 0 2px var(--surface-solid);
        background: var(--muted-foreground);
    }
    .presence[aria-pressed='true'] .indicator {
        background: var(--success);
    }
    .status {
        color: var(--muted-foreground);
        font-size: 13px;
    }
    [aria-pressed='true'] .status {
        color: var(--success);
    }
    [data-v='2'] .status {
        padding: 5px 10px;
        border-radius: 24px;
        background: var(--line);
    }
    [data-v='2'] [aria-pressed='true'] .status {
        background: var(--success-subtle);
    }
    .mark {
        width: 52px;
        height: 52px;
        border-radius: 15px;
        background: white;
        box-shadow: var(--panel-shadow);
        color: var(--ink-blue);
        font-size: 23px;
    }
    .mark img {
        width: 31px;
    }
    [data-v='1'] .mark {
        background: #535f5b;
    }
    [data-v='1'] .mark img {
        filter: brightness(0) invert(1);
    }
    [data-v='2'] .mark {
        background: var(--wash);
    }
    .pill {
        --tone: var(--ink-blue);
        border-radius: 24px;
        padding: 7px 13px;
        gap: 7px;
        font-size: 13px;
        color: var(--tone);
        background: color-mix(in srgb, var(--tone) 11%, transparent);
    }
    .pill[data-state='1'] {
        --tone: var(--warning);
    }
    .pill[data-state='2'] {
        --tone: var(--success);
    }
    .pin {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: currentColor;
    }
    [data-v='1'] .pill {
        background: var(--tone);
        color: var(--background);
    }
    [data-v='2'] .pill {
        background: transparent;
        box-shadow: inset 0 0 0 1px currentColor;
    }
    p {
        line-height: 1.9;
        word-break: keep-all;
    }
    mark {
        color: var(--ink-blue);
        background: var(--wash);
        padding: 2px 3px;
        border-radius: 4px;
        font-weight: 700;
    }
    [data-v='1'] mark {
        background: linear-gradient(transparent 70%, var(--wash) 70%);
        color: inherit;
    }
    [data-v='2'] mark {
        background: none;
    }
    @media (prefers-reduced-motion: reduce) {
        .frame img {
            transition: none;
        }
    }
</style>
