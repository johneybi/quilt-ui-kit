<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import { fly, fade } from 'svelte/transition';
    import { tick } from 'svelte';
    let open = $state(false),
        nested = $state(false),
        expanded = $state(false),
        done = $state(false),
        x = $state(18),
        y = $state(60);
    let trigger = $state<HTMLButtonElement>(undefined!),
        close = $state<HTMLButtonElement>(undefined!),
        more = $state<HTMLButtonElement>(undefined!),
        inner = $state<HTMLButtonElement>(undefined!);
    const tip = $derived(name === '툴팁 지연');
    const modal = $derived(!tip && !['팝오버 배치', '컨텍스트 메뉴'].includes(name));
    async function show(focus: boolean) {
        open = true;
        await tick();
        if (focus) close?.focus({ preventScroll: true });
    }
    async function hide(focus = true) {
        player.cancel();
        if (nested) {
            nested = false;
            await tick();
            more?.focus({ preventScroll: true });
            return;
        }
        open = false;
        expanded = false;
        if (focus) {
            trigger.focus({ preventScroll: true });
            player.cancel();
        }
    }
    function hover() {
        if (tip) {
            player.cancel();
            if (!open) player.after(380, () => show(false));
        }
    }
    function leave() {
        if (tip) player.after(200, () => hide(false));
    }
    export function run() {
        if (open) hide(false);
        else if (tip) hover();
        else show(false);
    }
    function keys(e: KeyboardEvent) {
        if (!open) return;
        if (e.key === 'Escape') hide();
        if (e.key === 'Tab' && modal) {
            const buttons = Array.from(
                (nested ? inner : close).parentElement!.querySelectorAll('button')
            );
            const first = buttons[0],
                last = buttons.at(-1)!;
            if (e.shiftKey && e.target === first) {
                e.preventDefault();
                last.focus();
            }
            if (!e.shiftKey && e.target === last) {
                e.preventDefault();
                first.focus();
            }
        }
    }
</script>

<svelte:window
    onkeydown={(e) => {
        if (trigger?.parentElement?.contains(e.target as Node)) keys(e);
    }}
/>
<div
    class="layer-demo"
    role="group"
    aria-label={name}
    onpointerenter={hover}
    onpointerleave={leave}
>
    <button
        class="paper trigger"
        bind:this={trigger}
        aria-expanded={open}
        onfocus={hover}
        onblur={leave}
        oncontextmenu={(e) => {
            if (name === '컨텍스트 메뉴') {
                e.preventDefault();
                x = Math.min(e.offsetX, e.currentTarget.clientWidth - 142);
                y = Math.min(e.offsetY, 90);
                show(true);
            }
        }}
        onclick={() => {
            player.cancel();
            if (open) hide();
            else show(!tip);
        }}
        >{done
            ? '삭제 완료'
            : tip
              ? 'ⓘ 수수료 안내'
              : name === '확인 창'
                ? '문서 삭제'
                : name === '컨텍스트 메뉴'
                  ? '우클릭 또는 탭'
                  : '상세 보기 →'}</button
    >
    {#if open}
        {#if modal}<button
                tabindex="-1"
                class="shade enter"
                out:fade={player.timing()}
                aria-label="배경 닫기"
                onclick={() => hide()}
            ></button>{/if}
        <div
            class="panel paper stack"
            out:fly={{
                ...player.timing(),
                x: name === '서랍 진입과 이탈' ? '100%' : 0,
                y: name === '바텀시트 스냅' ? '100%' : 0
            }}
            class:side={name === '서랍 진입과 이탈'}
            class:sheet={name === '바텀시트 스냅'}
            class:expanded
            class:context={name === '컨텍스트 메뉴'}
            class:popover={!modal}
            style:--x={x + 'px'}
            style:--y={y + 'px'}
            role={modal ? 'dialog' : 'group'}
            aria-label={name}
        >
            <button bind:this={close} onclick={() => hide()}>닫기 ×</button>
            <b
                >{tip
                    ? '기본 수수료 0원'
                    : name === '확인 창'
                      ? '이 문서를 삭제할까요?'
                      : name === '컨텍스트 메뉴'
                        ? '문서 메뉴'
                        : '상세 설정'}</b
            >
            {#if name === '확인 창'}<button
                    class="error"
                    onclick={() => {
                        done = true;
                        hide();
                    }}>삭제 확인</button
                >
            {:else if name === '중첩 레이어' || name === '배경 차단막'}<button
                    bind:this={more}
                    onclick={async () => {
                        nested = true;
                        await tick();
                        inner.focus();
                    }}>날짜 선택</button
                >
                {#if nested}<div class="paper nested enter">
                        <button bind:this={inner} onclick={() => hide()}>오늘 선택</button>
                    </div>{/if}
            {:else if name === '바텀시트 스냅'}<button onclick={() => (expanded = !expanded)}
                    >{expanded ? '줄이기' : '더 보기'}</button
                >{#if expanded}<p class="scroll">이메일 알림 · 문자 알림 · 앱 알림</p>{/if}
            {:else if !tip}<button
                    onclick={() => {
                        done = true;
                        hide();
                    }}>삭제</button
                >{/if}
        </div>{/if}
</div>

<style>
    .layer-demo {
        overflow: clip;
        height: 248px;
        position: relative;
    }
    .trigger {
        width: 100%;
        height: 70px;
    }
    .shade {
        position: absolute;
        inset: 0;
        background: #14203655;
        width: 100%;
        height: 100%;
    }
    .panel {
        position: absolute;
        inset: 12% 10% auto;
        box-shadow: 0 6px 30px #10204420;
        animation: appear var(--timing) backwards;
    }
    .side {
        inset: 0 0 0 auto;
        width: 74%;
        --start: translateX(100%);
    }
    .sheet {
        inset: auto 0 0;
        height: 162px;
        transition: height var(--timing);
        --start: translateY(100%);
    }
    .expanded {
        height: 98%;
    }
    .popover {
        inset: 72px 0 auto auto;
        transform-origin: top right;
    }
    .context {
        inset: var(--y) auto auto var(--x);
        width: 142px;
    }
    .nested {
        position: absolute;
        inset: 20% 4%;
        display: grid;
    }
    @keyframes appear {
        from {
            opacity: var(--start-opacity);
            transform: var(--start, translateY(var(--distance)) scale(var(--start-scale)));
        }
    }
</style>
