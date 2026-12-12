<script lang="ts">
    import { anatomy, type Part } from './anatomy';
    import type { Experiment } from './inventory';
    import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
    let {
        canvas,
        name,
        variant,
        url,
        side
    }: {
        canvas: HTMLElement;
        name: Experiment;
        variant: number;
        url: (name: string) => string;
        side: string;
    } = $props();

    const root = $derived(canvas.querySelector<HTMLElement>('.specimen')!);
    const definitions = $derived(anatomy(name, variant));
    let available = $state.raw<Part[]>([]);
    let selected = $state.raw<Part>();
    let target = $state.raw<Element>();
    let measurements = $state<string[]>([]);
    let tokens = $state<{ name: string; value: string }[]>([]);

    function select(part: Part, element = root.querySelector(part.selector)) {
        if (!element) return;
        selected = part;
        target = element;
    }

    $effect(() => {
        const parts = definitions;
        function refresh() {
            available = parts.filter((part) => root.querySelector(part.selector));
            if (selected && target && root.contains(target) && target.matches(selected.selector))
                return;
            const next = available.find((part) => part === selected) ?? available[0];
            if (next) select(next);
            else {
                selected = undefined;
                target = undefined;
            }
        }
        function inspect(event: Event) {
            let el = event.target;
            while (el instanceof Element && el !== root) {
                const match = parts.find(
                    (part) => el instanceof Element && el.matches(part.selector)
                );
                if (match) {
                    select(match, el);
                    return;
                }
                el = el.parentElement;
            }
        }
        const observer = new MutationObserver(refresh);
        observer.observe(root, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: [
                'aria-pressed',
                'aria-selected',
                'aria-current',
                'data-state',
                'hidden',
                'class'
            ]
        });
        root.addEventListener('pointermove', inspect);
        root.addEventListener('pointerdown', inspect);
        root.addEventListener('focusin', inspect);
        queueMicrotask(refresh);
        return () => {
            observer.disconnect();
            root.removeEventListener('pointermove', inspect);
            root.removeEventListener('pointerdown', inspect);
            root.removeEventListener('focusin', inspect);
        };
    });

    $effect(() => {
        const el = target;
        const part = selected;
        if (!el || !part) return;
        el.setAttribute('data-inspected', '');
        function measure() {
            if (!el || !part) return;
            const style = getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            measurements = [
                Math.round(rect.width) + ' × ' + Math.round(rect.height) + 'px',
                '글자 ' + style.fontSize,
                '반경 ' + style.borderRadius,
                '안쪽 ' + style.padding
            ];
            const refs = el.classList.contains('negative') ? ['--destructive'] : part.tokens;
            tokens = refs
                .map((name) => ({ name, value: style.getPropertyValue(name).trim() }))
                .filter((token) => token.value);
        }
        measure();
        const resize = new ResizeObserver(measure);
        resize.observe(el);
        const changes = new MutationObserver(measure);
        changes.observe(el, {
            attributes: true,
            attributeFilter: [
                'class',
                'style',
                'aria-pressed',
                'aria-selected',
                'data-state',
                'aria-checked'
            ]
        });
        const lab = canvas.closest('[data-slot=design-lab]');
        if (lab) changes.observe(lab, { attributes: true, attributeFilter: ['data-mode'] });
        return () => {
            resize.disconnect();
            changes.disconnect();
            el.removeAttribute('data-inspected');
        };
    });
</script>

<div class="inspector" role="group" aria-label={side + ' 구성 분석'}>
    <div class="parts">
        {#each available as part (part.label)}
            <button
                aria-pressed={selected === part}
                onpointermove={() => select(part)}
                onfocus={() => select(part)}
                onclick={() => select(part)}>{part.label}</button
            >
        {/each}
    </div>
    {#if selected}
        <div class="caption">
            <strong>{selected.label}</strong>
            {#if selected.item !== name}
                <a href={url(selected.item)}>{selected.item}<ArrowUpRight size={14} /></a>
            {/if}
        </div>
        <div class="measurements">
            {#each measurements as value (value)}<span>{value}</span>{/each}
        </div>
        <dl>
            {#each tokens as token (token.name)}
                <div>
                    <dt>{token.name}</dt>
                    <dd>
                        {#if token.value.length > 65}
                            <details><summary>값 펼치기</summary>{token.value}</details>
                        {:else}
                            {token.value}
                        {/if}
                    </dd>
                </div>
            {:else}
                <p>직접 연결된 토큰 없음</p>
            {/each}
        </dl>
    {/if}
</div>

<style>
    :global([data-slot='design-lab'] [data-inspected]) {
        outline: 2px solid var(--blue) !important;
        outline-offset: 3px;
    }
    .inspector {
        padding: 14px 16px;
        border-top: 1px solid var(--line);
        font-size: 12px;
        min-height: 188px;
    }
    .parts,
    .caption,
    a,
    .measurements {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
    }
    button {
        padding: 5px 9px;
        background: var(--chrome-soft);
        border-radius: 7px;
        font-weight: 550;
    }
    button[aria-pressed='true'] {
        background: var(--wash);
        color: var(--ink-blue);
    }
    .caption {
        margin: 14px 0 6px;
        justify-content: space-between;
        font-size: 13px;
    }
    a {
        color: var(--ink-blue);
        gap: 3px;
    }
    .measurements {
        gap: 4px 12px;
        font-variant-numeric: tabular-nums;
    }
    .measurements,
    dd,
    p {
        color: var(--muted-foreground);
    }
    summary {
        cursor: pointer;
        color: var(--ink-blue);
    }
    dl {
        margin-top: 10px;
    }
    dl div {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
        gap: 10px;
        padding: 4px 0;
        font: 12px/1.5 monospace;
        overflow-wrap: anywhere;
    }
</style>
