<script lang="ts">
    import { Spring, prefersReducedMotion } from 'svelte/motion';
    import { onMount } from 'svelte';

    export interface PillOption {
        id: string;
        label: string;
        count?: number;
    }

    let {
        options,
        value,
        onChange,
        variant = 'segmented',
        ariaLabel,
        class: className = ''
    }: {
        options: readonly PillOption[];
        value: string;
        onChange: (id: string) => void;
        variant?: 'dark-capsule' | 'segmented';
        ariaLabel: string;
        class?: string;
    } = $props();

    let containerEl = $state<HTMLDivElement | null>(null);
    let buttonEls = $state<Record<string, HTMLButtonElement | null>>({});
    let ready = $state(false);
    const reducedMotion = $derived(prefersReducedMotion.current);

    const pillLeft = new Spring(0, { stiffness: 0.24, damping: 0.78 });
    const pillWidth = new Spring(0, { stiffness: 0.24, damping: 0.78 });

    function syncPill(instant = false) {
        const activeBtn = buttonEls[value];
        if (!activeBtn || !containerEl) return;
        const left = activeBtn.offsetLeft;
        const width = activeBtn.offsetWidth;
        if (instant || !ready || reducedMotion) {
            pillLeft.set(left, { instant: true });
            pillWidth.set(width, { instant: true });
            ready = true;
        } else {
            pillLeft.target = left;
            pillWidth.target = width;
        }
    }

    onMount(() => {
        syncPill(true);
        if (!containerEl) return;
        const observer = new ResizeObserver(() => syncPill(true));
        observer.observe(containerEl);
        return () => observer.disconnect();
    });

    $effect(() => {
        // value와 options 길이가 바뀔 때 활성 필 위치를 다시 맞춘다.
        void value;
        void options.length;
        syncPill(false);
    });
</script>

<div
    bind:this={containerEl}
    role="tablist"
    aria-label={ariaLabel}
    class="relative inline-flex select-none items-center {variant === 'dark-capsule'
        ? 'lab-capsule gap-0.5 rounded-full p-[5px]'
        : 'lab-segmented gap-0.5 rounded-xl p-1'} {className}"
>
    {#if ready}
        <span
            aria-hidden="true"
            class="pointer-events-none absolute rounded-full {variant === 'dark-capsule'
                ? 'lab-capsule-pill inset-y-[5px]'
                : 'lab-segmented-pill inset-y-1 rounded-[9px]'}"
            style:transform="translate3d({pillLeft.current}px, 0, 0)"
            style:width="{pillWidth.current}px"
        ></span>
    {/if}

    {#each options as option (option.id)}
        {@const active = option.id === value}
        <button
            bind:this={buttonEls[option.id]}
            type="button"
            role="tab"
            aria-selected={active}
            onclick={() => onChange(option.id)}
            class="relative z-10 inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-semibold transition-colors duration-200 active:scale-[0.97] {variant ===
            'dark-capsule'
                ? active
                    ? 'text-(--lab-accent-ink) h-9 rounded-full px-4 text-[13.5px]'
                    : 'text-(--lab-panel-muted) hover:text-(--lab-panel-ink) h-9 rounded-full px-4 text-[13.5px]'
                : active
                  ? 'text-foreground h-8 rounded-[9px] px-3 text-xs sm:px-3.5 sm:text-[13px]'
                  : 'text-muted-foreground hover:text-foreground h-8 rounded-[9px] px-3 text-xs sm:px-3.5 sm:text-[13px]'}"
        >
            <span>{option.label}</span>
            {#if option.count && option.count > 0}
                <span
                    class="inline-grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10.5px] font-bold tabular-nums transition-colors duration-200 {variant ===
                    'dark-capsule'
                        ? active
                            ? 'bg-black/18 text-(--lab-accent-ink)'
                            : 'bg-white/12 text-(--lab-panel-ink)'
                        : active
                          ? 'bg-(--lab-accent-soft) text-(--lab-accent-text)'
                          : 'bg-(--lab-well) text-muted-foreground'}"
                >
                    {option.count}
                </span>
            {/if}
        </button>
    {/each}
</div>

<style>
    .lab-capsule {
        background: var(--lab-panel);
        box-shadow: var(--lab-shadow);
    }

    .lab-capsule-pill {
        left: 0;
        background: var(--lab-accent);
        box-shadow: var(--lab-accent-glow);
    }

    .lab-segmented {
        background: var(--lab-well);
        box-shadow: inset 0 0 0 1px var(--lab-line);
    }

    .lab-segmented-pill {
        left: 0;
        background: var(--lab-card);
        box-shadow:
            0 1px 2px color-mix(in oklab, var(--neutral-950) 8%, transparent),
            inset 0 0 0 1px var(--lab-line);
    }
</style>
