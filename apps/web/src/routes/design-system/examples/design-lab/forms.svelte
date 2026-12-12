<script lang="ts">
    import type { PreviewProps } from './previews';
    import { Input } from '$lib/components/ui/input';
    import { Textarea } from '$lib/components/ui/textarea';
    import { Avatar } from '$lib/components/ui/avatar';
    import Marker from './marker.svelte';
    import Eye from '@lucide/svelte/icons/eye';
    import EyeOff from '@lucide/svelte/icons/eye-off';
    import Plus from '@lucide/svelte/icons/plus';
    import Minus from '@lucide/svelte/icons/minus';
    let { name, variant, contextual }: PreviewProps = $props();
    const id = $props.id();
    let saved = $state('QUILT');
    let draft = $state('');
    let value = $state('');
    let touched = $state(false);
    let visible = $state(false);
    let count = $state(1);
    let money = $state<number | undefined>(12000);
    let selected = $state(0);
    let digits = $state(['', '', '', '']);
    let boxes = $state<HTMLInputElement[]>([]);
    let file = $state('');
    let message = $state('');
    let date = $state('');
    const colors = ['var(--blue)', 'var(--success)', 'var(--warning)'];
    const choices = $derived(
        name === '선택 카드'
            ? ['블루', '포레스트', '선셋']
            : name === '담당자 선택'
              ? ['전체', '민서', '지호']
              : ['매출', '주문', '방문']
    );
    const error = $derived(
        !value.trim()
            ? '필수 항목을 입력하세요'
            : name === '필드 검증' && value.trim().toLowerCase() === 'quilt'
              ? '이미 사용 중인 이름이에요'
              : ''
    );
    function fill(index: number, raw: string) {
        const numbers = raw.replace(/\D/g, '').slice(0, 4 - index);
        digits[index] = '';
        for (let i = 0; i < numbers.length; i++) digits[index + i] = numbers[i];
        boxes[index].value = digits[index];
        boxes[Math.min(index + numbers.length, 3)]?.focus();
    }
    function choose(files: FileList | null) {
        if (files?.length) file = files[0].name;
    }
</script>

{#if name === '분할 입력'}
    <div class="flex gap-2">
        {#each digits as digit, i (i)}
            <input
                aria-label={'인증번호 ' + (i + 1) + '번째'}
                bind:this={boxes[i]}
                class="min-w-0 text-center"
                value={digit}
                inputmode="numeric"
                type={variant === 1 ? 'password' : 'text'}
                onfocus={(e) => e.currentTarget.select()}
                oninput={(e) => fill(i, e.currentTarget.value)}
                onpaste={(e) => {
                    e.preventDefault();
                    fill(i, e.clipboardData?.getData('text') ?? '');
                }}
                onkeydown={(e) => {
                    if (e.key === 'Backspace' && !digit && i) {
                        e.preventDefault();
                        digits[i - 1] = '';
                        boxes[i - 1].focus();
                    }
                }}
            />
        {/each}
    </div>
    {#if contextual}<small
            >{digits.every(Boolean) ? '입력 완료' : '인증번호 네 자리를 입력하세요'}</small
        >{/if}
{:else if name === '수량 증감기'}
    <div class="center" class:connected={variant === 0} class:round={variant === 1}>
        <button aria-label="수량 감소" disabled={count <= 1} onclick={() => count--}
            ><Minus size={16} /></button
        ><output aria-live="polite">{count}</output>
        <button aria-label="수량 증가" disabled={count >= 99} onclick={() => count++}
            ><Plus size={16} /></button
        >
    </div>
    {#if contextual}<div class="spread">
            합계<strong>{(count * 12000).toLocaleString('ko-KR')}원</strong>
        </div>{/if}
{:else if name === '금액 입력'}
    <label for={id}>결제 금액</label>
    <div class="flex items-center gap-2">
        <input {id} type="number" min="0" step="1" bind:value={money} /><strong>원</strong>
    </div>
    {#if money === undefined || money < 0 || !Number.isSafeInteger(money)}<p role="alert">
            0 이상의 정수를 입력하세요
        </p>
    {:else if contextual}<output>배송비 포함 {(money + 3000).toLocaleString('ko-KR')}원</output
        >{/if}
{:else if name === '날짜·시간 입력'}
    <label for={id}>회의 일시</label><input {id} type="datetime-local" bind:value={date} />
    {#if date && Date.parse(date) < Date.now()}<p role="alert">
            현재 이후의 일시를 선택하세요
        </p>{:else if contextual}<p>{date.replace('T', ' ') || '일정을 선택하세요'}</p>{/if}
{:else if name === '단일 선택 그룹' || name === '선택 카드' || name === '담당자 선택'}
    <div class={variant === 2 ? 'choices' : 'stack'}>
        {#each choices as choice, i (choice)}
            <button
                class:sheet-option={variant === 1}
                aria-label={choice}
                aria-pressed={i === selected}
                onclick={() => (selected = i)}
            >
                {#if name === '선택 카드'}<Marker
                        color={colors[i]}
                        {variant}
                    />{#if variant === 0}<span class="swatch" style:background={colors[i]}
                        ></span>{/if}
                {:else if name === '담당자 선택' && variant !== 1}<Avatar name={choice} size="sm" />
                {:else if name === '단일 선택 그룹'}<span aria-hidden="true"
                        >{selected === i ? '◉' : '○'}</span
                    >{/if}
                {#if name !== '담당자 선택' || variant !== 0}{choice}{/if}</button
            >
        {/each}
    </div>
    {#if contextual}<div class="spread">선택 항목<output>{choices[selected]}</output></div>{/if}
{:else if name === '파일 입력'}
    <label
        class="drop"
        class:compact={variant === 2}
        ondragover={(e) => e.preventDefault()}
        ondrop={(e) => {
            e.preventDefault();
            choose(e.dataTransfer?.files ?? null);
        }}
    >
        <strong>파일 선택</strong>{#if variant !== 2}<small>또는 여기에 파일을 놓으세요</small>{/if}
        <input
            type="file"
            aria-label="첨부 파일"
            onchange={(e) => {
                choose(e.currentTarget.files);
                e.currentTarget.value = '';
            }}
        /></label
    >
    {#if file}<div class="row">
            {file}<button onclick={() => (file = '')}>제거</button>
        </div>{:else if contextual}<small>대기 중인 파일이 없어요.</small>{/if}
{:else if name === '저장할 변경 표시'}
    <Input
        aria-label="프로젝트 이름"
        value={touched ? value : saved}
        oninput={(e) => {
            value = e.currentTarget.value;
            touched = true;
            message = '';
        }}
    />
    {#if touched && value !== saved}<small>저장하지 않은 변경사항</small>
        <div class="cluster">
            <button onclick={() => (touched = false)}>취소</button><button
                class="primary"
                disabled={!value.trim()}
                onclick={() => {
                    saved = value;
                    touched = false;
                    message = '저장했어요';
                }}>저장</button
            >
        </div>{/if}
    {#if contextual}<p>현재 이름 · {saved}</p>{/if}
{:else if name === '초안과 최종 제출'}
    <Textarea
        aria-label="메시지"
        placeholder="내용을 입력하세요"
        bind:value
        oninput={() => (message = '')}
    />
    <div class="spread">
        <button
            disabled={!value.trim()}
            onclick={() => {
                draft = value;
                message = '초안 저장됨';
            }}>임시 저장</button
        >
        {#if draft}<button
                onclick={() => {
                    value = draft;
                    message = '초안을 불러왔어요';
                }}>불러오기</button
            >{/if}
        <button
            class="primary"
            disabled={!value.trim()}
            onclick={() => {
                value = '';
                message = '제출 완료';
            }}>제출</button
        >
    </div>
{:else}
    {@const password = name === '비밀번호 입력'}
    <label for={id}>{password ? '비밀번호' : '표시 이름'} <span class="danger">*</span></label>
    <div class="flex items-center gap-1">
        <Input
            {id}
            type={password && !visible ? 'password' : 'text'}
            bind:value
            aria-describedby={id + '-help'}
            aria-invalid={touched && !!error}
            required
            onblur={() => (touched = true)}
            placeholder={password ? '비밀번호 입력' : '이름 입력'}
        />
        {#if password}<button
                aria-label="비밀번호 표시"
                aria-pressed={visible}
                onclick={() => (visible = !visible)}
                >{#if visible}<EyeOff size={17} />{:else}<Eye size={17} />{/if}</button
            >{/if}
    </div>
    <small id={id + '-help'} class:danger={touched && !!error} aria-live="polite"
        >{touched
            ? error || '입력 완료'
            : password
              ? '입력한 내용을 확인할 수 있어요'
              : name === '필드 검증'
                ? 'QUILT는 이미 사용 중이에요'
                : '프로필에 표시할 이름이에요'}</small
    >
    {#if contextual || name === '필드 검증'}<button class="primary" onclick={() => (touched = true)}
            >확인</button
        >{/if}
{/if}
{#if message}<p role="status">{message}</p>{/if}

<style>
    .connected {
        border: 1px solid var(--line);
        border-radius: 10px;
        justify-self: center;
    }
    .round button {
        background: var(--surface-solid);
        border-radius: 50%;
        box-shadow: var(--panel-shadow);
    }
    .sheet-option {
        border: 1px solid var(--line);
        padding: 12px;
    }
    .swatch {
        width: 46px;
        height: 22px;
        border-radius: 6px;
    }
    .drop {
        display: grid;
        gap: 6px;
        position: relative;
        text-align: center;
        padding: 26px 10px;
        border-radius: 14px;
        border: 1px dashed var(--muted-foreground);
    }
    .drop:focus-within {
        outline: 2px solid var(--blue);
    }
    .drop input {
        position: absolute;
        opacity: 0;
        inset: 0;
        height: 100%;
        cursor: pointer;
    }
    .drop.compact {
        padding: 8px;
    }
    :global([data-v='1']) .drop {
        background: var(--wash);
        border: none;
    }
</style>
