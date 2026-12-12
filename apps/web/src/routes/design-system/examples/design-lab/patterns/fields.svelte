<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import { tick } from 'svelte';
    let text = $state(''),
        saved = $state(''),
        focused = $state(false),
        visible = $state(false),
        editing = $state(false),
        saving = $state(false),
        checked = $state(false),
        matches = $state<string[]>([]);
    let edit = $state<HTMLButtonElement>(undefined!),
        input = $state<HTMLInputElement>(undefined!);
    function search(value: string) {
        text = value;
        matches = [];
        player.after(
            360,
            () =>
                (matches = value
                    ? ['디자인', '디자인 시스템', '디자인 토큰', '대시보드'].filter((v) =>
                          v.includes(value)
                      )
                    : [])
        );
    }
    function save() {
        const snapshot = text;
        saving = true;
        player.after(850, () => {
            saved = snapshot;
            saving = false;
        });
    }
    async function toggle(commit = false) {
        if (editing) {
            if (commit) saved = text;
            else text = saved;
        }
        editing = !editing;
        await tick();
        (editing ? input : edit)?.focus({ preventScroll: true });
    }
    export function run() {
        switch (name) {
            case '입력 초점 전환':
                focused = !focused;
                break;
            case '오류 표시':
                text = 'quilt';
                checked = true;
                break;
            case '분할 입력 이동':
                text = '1';
                player.after(280, () => (text = '12'));
                player.after(600, () => (text = '1234'), 'paste');
                break;
            case '비밀번호 공개':
                text = 'sample';
                visible = true;
                break;
            case '자동 높이':
                text = '첫 번째 문단\n두 번째 문단\n세 번째 문단';
                break;
            case '자동 완성':
                search('디');
                break;
            case '인라인 편집':
                editing = true;
                text = '새 프로젝트';
                break;
            default:
                text = '수정한 제목';
        }
    }
</script>

<div class="stack paper">
    {#if name === '분할 입력 이동'}
        <label class="code"
            ><input
                aria-label="인증번호"
                inputmode="numeric"
                maxlength="4"
                value={text}
                oninput={(e) => {
                    player.cancel();
                    player.cancel('paste');
                    text = e.currentTarget.value.replace(/\D/g, '');
                }}
            />
            {#each [0, 1, 2, 3] as n (n)}<b class="change" class:chosen={text.length === n}
                    >{#key text[n]}<span class="enter">{text[n] || '·'}</span>{/key}</b
                >{/each}</label
        ><small>인증번호 네 자리 · 붙여넣기 가능</small>
    {:else if name === '비밀번호 공개'}
        <input
            type={visible ? 'text' : 'password'}
            autocomplete="off"
            aria-label="테스트 비밀번호"
            placeholder="예시 문자열"
            class="change"
            class:chosen={visible}
            bind:value={text}
        /><button onclick={() => (visible = !visible)}>{visible ? '숨기기' : '보기'}</button>
    {:else if name === '자동 높이'}
        <textarea
            aria-label="메모"
            class="change"
            placeholder="여러 줄을 입력하세요"
            bind:value={text}
            style:height={Math.min(
                180,
                58 +
                    text
                        .split('\n')
                        .reduce((n, line) => n + Math.max(1, Math.ceil(line.length / 16)), 0) *
                        22
            ) + 'px'}
        ></textarea>
    {:else if name === '인라인 편집'}
        {#if editing}<input class="enter" bind:this={input} aria-label="제목" bind:value={text} />
            <div class="row">
                <button onclick={() => toggle(true)}>저장</button><button onclick={() => toggle()}
                    >취소</button
                >
            </div>
        {:else}<button bind:this={edit} onclick={() => toggle()}
                >{saved || '프로젝트'} · 편집</button
            >{/if}
    {:else if name === '자동 완성'}
        <input
            aria-label="검색"
            placeholder="디자인 또는 대시보드"
            value={text}
            oninput={(e) => search(e.currentTarget.value)}
        />
        {#each matches as match, i (match)}<button
                class="enter"
                style:--order={i}
                onclick={() => {
                    text = match;
                    matches = [];
                }}>{match}</button
            >{/each}
    {:else if name === '변경사항 표시'}
        <input aria-label="제목" placeholder="제목을 수정하세요" bind:value={text} />
        {#if text !== saved || saving}<button class="enter primary" disabled={saving} onclick={save}
                >{saving ? '저장 중' : '변경사항 저장'}</button
            >{:else if saved}<small class="enter">✓ 저장됨</small>{/if}
    {:else}
        <label
            >이메일<input
                class="change"
                class:chosen={focused}
                type="email"
                bind:value={text}
                onfocus={() => (focused = true)}
                onblur={() => (focused = false)}
            /></label
        >
        <div style="min-height:26px">
            {#if name === '오류 표시' && checked}<p class="enter" class:error={!text.includes('@')}>
                    {text.includes('@') ? '✓ 확인 완료' : '! @가 포함된 주소를 입력하세요'}
                </p>{:else if focused}<p class="enter accent">연락받을 이메일을 입력하세요</p>{/if}
        </div>
        {#if name === '오류 표시'}<button onclick={() => (checked = true)}>확인</button>{/if}
    {/if}
</div>

<style>
    .code {
        display: flex;
        position: relative;
        gap: 8px;
    }
    .code input {
        position: absolute;
        inset: 0;
        opacity: 0;
        height: 100%;
    }
    .code b {
        flex: 1;
        text-align: center;
        border: 1px solid var(--line);
        border-radius: 10px;
        padding: 14px 0;
    }
    .code span {
        display: block;
    }
    .code:focus-within {
        outline: 2px solid var(--blue);
    }
</style>
