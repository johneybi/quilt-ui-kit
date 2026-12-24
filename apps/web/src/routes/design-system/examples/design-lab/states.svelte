<script lang="ts">
    import { prefersReducedMotion } from 'svelte/motion';
    import { fly, fade } from 'svelte/transition';
    const speed = $derived(prefersReducedMotion.current ? 0 : 230);
    import type { PreviewProps } from './previews';
    import Steps from './steps.svelte';
    import { Input } from '$lib/components/ui/input';
    import Check from '@lucide/svelte/icons/circle-check';
    import Alert from '@lucide/svelte/icons/triangle-alert';
    import Info from '@lucide/svelte/icons/info';
    import Inbox from '@lucide/svelte/icons/inbox';
    import { tick } from 'svelte';
    let { name, variant, contextual }: PreviewProps = $props();
    let open = $state(true);
    let message = $state('');
    let text = $state('주간 보고서');
    let stage = $state(1);
    let sequence = $state(0);
    let trigger = $state<HTMLButtonElement>();
    let cancel = $state<HTMLButtonElement>();
    const steps = ['계정', '프로필', '완료'];
    const scope = $derived(['외관', '데모 데이터', '전체 설정'][variant]);
    const icons = [Info, Check, Alert];
    const notice = ['인증 메일을 보냈어요', '인증을 마쳤어요', '인증 기한이 얼마 남지 않았어요'];
    const transient = $derived(
        name === '토스트' || name === '실행 취소 토스트' || name === '인라인 저장 피드백'
    );
    $effect(() => {
        if (!transient || !sequence || !open) return;
        const timer = setTimeout(() => (open = false), 5000);
        return () => clearTimeout(timer);
    });
    function escapeMenu(event: KeyboardEvent) {
        if (event.key === 'Escape') change(false);
    }
    async function change(show: boolean, result = '') {
        open = show;
        message = result;
        await tick();
        (show ? cancel : trigger)?.focus();
    }
</script>

{#if name === '팝오버' || name === '컨텍스트 메뉴'}
    {@const menu = name === '컨텍스트 메뉴'}
    <div
        class="stack"
        class:reverse={variant === 1}
        oncontextmenu={(e) => {
            if (menu) {
                e.preventDefault();
                change(true);
            }
        }}
        role="group"
        aria-label={name}
    >
        <button
            aria-expanded={open}
            onkeydown={escapeMenu}
            bind:this={trigger}
            onclick={() => change(!open)}>{menu ? '시안.pdf · 옵션' : '알림 설정'}</button
        >
        {#if open}
            <div
                transition:fly={{ y: variant === 1 ? 8 : -8, duration: speed }}
                class={variant === 2 ? 'stack' : 'sheet pop'}
            >
                {#if menu}<strong>시안.pdf</strong><button
                        onkeydown={escapeMenu}
                        bind:this={cancel}
                        onclick={() => change(false, '사본 생성 완료')}>복제</button
                    >
                    <hr />
                    <button
                        class="danger"
                        onkeydown={escapeMenu}
                        onclick={() => change(false, '휴지통으로 이동했어요')}>삭제</button
                    >
                {:else}<strong>알림 받기</strong>
                    <p>새 댓글을 알려 드려요.</p>
                    <button
                        onkeydown={escapeMenu}
                        bind:this={cancel}
                        onclick={() => change(false, '알림을 켰어요')}>알림 켜기</button
                    >{/if}
            </div>{/if}
    </div>
    {#if contextual}<small>{menu ? '문서 1개 선택됨' : '프로젝트 · 모바일 앱'}</small>{/if}
{:else if name === '알림 다이얼로그' || name === '확인 다이얼로그' || name === '기본값 복원'}
    {@const info = name === '알림 다이얼로그'}
    {@const reset = name === '기본값 복원'}
    {@const heading = info
        ? '저장했어요'
        : reset
          ? scope + '을 초기화할까요?'
          : '변경사항을 버릴까요?'}
    {#if open}
        <div class="backdrop" transition:fade={{ duration: speed }}>
            <div
                role="dialog"
                transition:fly={{ y: 14, duration: speed }}
                tabindex="-1"
                aria-label={heading}
                class="sheet"
                onkeydown={(e) => {
                    if (e.key === 'Escape') change(false, '취소했어요');
                }}
            >
                <strong>{heading}</strong>
                <p>
                    {info
                        ? '팀원에게도 변경된 내용이 보여요.'
                        : reset
                          ? [
                                '색상과 화면 모드를 복원합니다.',
                                '예시 문서와 활동을 복원합니다.',
                                '외관과 데모 데이터를 함께 복원합니다.'
                            ][variant]
                          : '편집 전 내용으로 돌아가요.'}
                </p>
                <div class="cluster">
                    {#if !info}<button
                            onkeydown={escapeMenu}
                            bind:this={cancel}
                            onclick={() => change(false, '취소했어요')}>취소</button
                        >{/if}
                    <button
                        class="primary"
                        onclick={() =>
                            change(
                                false,
                                info
                                    ? '확인 완료'
                                    : reset
                                      ? scope + ' 복원 완료'
                                      : '변경사항을 버렸어요'
                            )}>{info ? '확인' : reset ? '복원' : '버리기'}</button
                    >
                </div>
            </div>
        </div>
    {:else}<button onkeydown={escapeMenu} bind:this={trigger} onclick={() => change(true)}
            >다시 열기</button
        >{/if}
    {#if contextual}<small>프로필 설정 · 미리보기</small>{/if}
{:else if name === '인라인 알림'}
    {@const Icon = icons[variant]}
    {#if open}<div class="sheet">
            <div class="cluster">
                <Icon
                    size={18}
                    color={['var(--ink-blue)', 'var(--success)', 'var(--warning)'][variant]}
                /><strong>{notice[variant]}</strong>
            </div>
            {#if contextual}<p>minseo@example.com</p>{/if}<button onclick={() => (open = false)}
                >닫기</button
            >
        </div>
    {:else}<button onclick={() => (open = true)}>다시 보기</button>{/if}
{:else if name === '토스트' || name === '실행 취소 토스트'}
    {@const undo = name === '실행 취소 토스트'}
    <button
        class="outline-btn"
        onclick={() => {
            sequence++;
            open = true;
            message = '';
        }}>{undo ? '보관' : '알림 표시'}</button
    >
    {#if open}
        <div
            transition:fly={{ y: 12, duration: speed }}
            class="toast"
            class:light={variant === 1}
            role="status"
        >
            <strong>{undo ? '보관함으로 옮겼어요' : '저장했어요'}</strong>
            <button
                onclick={() => {
                    open = false;
                    message = undo ? '받은 편지함에 복원했어요' : '';
                }}>{undo ? '실행 취소' : '닫기'}</button
            >
        </div>{/if}
    {#if contextual}<small>회의 일정 안내 · 민서</small>{/if}
{:else if name === '단계별 진행'}
    <Steps labels={steps} {variant} bind:index={stage} />
    <div class="spread">
        <button disabled={stage === 0} onclick={() => stage--}>이전</button><strong
            >{steps[stage]}</strong
        ><button onclick={() => (stage = (stage + 1) % 3)}
            >{stage === 2 ? '다시 시작' : '다음'}</button
        >
    </div>
    {#if contextual}<p>
            {['이메일을 확인하세요', '표시할 이름을 등록하세요', '가입을 마쳤어요'][stage]}
        </p>{/if}
{:else if name === '인라인 저장 피드백'}
    <form
        class="stack"
        onsubmit={(e) => {
            e.preventDefault();
            sequence++;
            open = true;
        }}
    >
        <Input aria-label="문서 제목" bind:value={text} oninput={() => (open = false)} />
        <button disabled={!text.trim()}>저장</button>
    </form>
    {#if open}<div class="cluster" role="status">
            <Check size={16} color="var(--success)" />저장됨
        </div>{/if}
    {#if contextual}<small>팀 문서 · 자동 동기화</small>{/if}
{:else}
    {@const failed = name === '실패와 사라진 항목'}
    {@const done = name === '완료 후 빈 상태'}
    {@const Icon = failed ? Alert : done ? Check : Inbox}
    <div class={variant === 1 ? 'sheet text-center' : 'stack text-center'}>
        <div class="center"><Icon size={variant === 2 ? 20 : 32} /></div>
        {#if open}
            <strong
                >{failed
                    ? variant === 1
                        ? '삭제된 파일이에요'
                        : '파일을 열지 못했어요'
                    : done
                      ? '오늘 할 일을 모두 마쳤어요'
                      : '첫 프로젝트를 만들어 보세요'}</strong
            >
            {#if contextual}<p>
                    {failed
                        ? '파일 목록에서 다시 확인하세요.'
                        : done
                          ? '남은 일정이 없어요.'
                          : '팀원들과 함께 작업할 수 있어요.'}
                </p>{/if}
            <button onclick={() => (open = false)}
                >{failed
                    ? variant === 1
                        ? '목록으로'
                        : '다시 시도'
                    : done
                      ? '완료한 일 보기'
                      : '프로젝트 만들기'}</button
            >
        {:else}<strong
                >{failed ? '보고서.pdf' : done ? '주간 보고서 작성 완료' : '새 프로젝트'}</strong
            ><button onclick={() => (open = true)}>처음으로</button>{/if}
    </div>
{/if}
{#if message}<p role="status">{message}</p>{/if}

<style>
    .stack.reverse {
        display: flex;
        flex-direction: column-reverse;
    }
    .pop {
        box-shadow: var(--overlay-shadow);
    }
    .backdrop {
        padding: 20px 12px;
        background: rgb(24 34 48/0.22);
        border-radius: 16px;
    }
    .backdrop .sheet[role='dialog'] {
        background: var(--surface-solid);
        box-shadow: var(--overlay-shadow);
    }
    :global([data-v='1']) .backdrop strong {
        font-size: 18px;
        color: var(--ink-blue);
    }
    .toast {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        background: var(--foreground);
        color: var(--background);
        padding: var(--gap);
        border-radius: var(--edge);
        box-shadow: var(--overlay-shadow);
    }
    .toast.light {
        background: var(--surface-solid);
        color: var(--ink-blue);
    }
    .toast button {
        color: inherit;
        text-decoration: underline;
    }
</style>
