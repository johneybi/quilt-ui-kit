<script lang="ts">
    import ChevronDown from '@lucide/svelte/icons/chevron-down';
    import Network from '@lucide/svelte/icons/network';
    import { inventory, type InventoryItem } from './inventory';
    let {
        active,
        url,
        expanded
    }: { active: InventoryItem; url: (name: string) => string; expanded: boolean } = $props();
    const sides = $derived([
        { label: '구성 요소', names: active.parts },
        { label: '이 UI를 포함하는 조합', names: active.parents }
    ]);
</script>

<details open={expanded} class="graph">
    <summary>
        <Network size={17} /> 구성 관계
        <span>하위 {active.parts.length} · 상위 {active.parents.length}</span>
        <ChevronDown size={16} />
    </summary>
    <p>인벤토리에서 구성할 수 있는 예시입니다. 항목을 선택해 다른 조합을 살펴보세요.</p>
    <div class="tree">
        {#each sides as side, i (side.label)}
            {#if i === 1}<strong>{active.name}</strong>{/if}
            <div class="branch">
                <h3>{side.label}</h3>
                <ul>
                    {#each side.names as name (name)}
                        {@const target = inventory.find((item) => item.name === name)}
                        {#if target}
                            <li>
                                <a href={url(name)}
                                    >{name}<small>{target.roles.join(' · ')}</small></a
                                >
                            </li>
                        {/if}
                    {:else}
                        <li class="empty">연결된 항목이 없어요.</li>
                    {/each}
                </ul>
            </div>
        {/each}
    </div>
</details>

<style>
    .graph {
        margin: 24px 0;
        border-block: 1px solid var(--line);
        padding: 15px 0;
    }
    summary,
    h3,
    strong {
        font-weight: 650;
    }
    summary,
    a {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    summary {
        cursor: pointer;
        list-style: none;
    }
    summary::-webkit-details-marker {
        display: none;
    }
    summary :global(svg:last-child) {
        margin-left: auto;
    }
    details[open] summary :global(svg:last-child) {
        rotate: 180deg;
    }
    p,
    span,
    small,
    .empty {
        font-size: 12px;
        color: var(--muted-foreground);
        font-weight: 450;
    }
    p {
        margin: 8px 0 16px;
        word-break: keep-all;
    }
    .tree {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: 24px;
    }
    strong {
        position: relative;
        text-align: center;
        background: var(--wash);
        color: var(--ink-blue);
        border-radius: 10px;
        padding: 12px 16px;
    }
    strong::before,
    strong::after {
        content: '';
        position: absolute;
        top: 50%;
        width: 24px;
        height: 1px;
        background: var(--line);
    }
    strong::before {
        right: 100%;
    }
    strong::after {
        left: 100%;
    }
    .branch {
        background: var(--canvas-grouped);
        border: 1px solid var(--line);
        border-radius: 14px;
        padding: 10px;
        min-width: 0;
    }
    h3 {
        padding: 4px 9px 8px;
        font-size: 13px;
    }
    ul {
        max-height: 208px;
        overflow: auto;
    }
    a,
    .empty {
        justify-content: space-between;
        font-size: 13px;
        padding: 8px 9px;
        border-radius: 7px;
        flex-wrap: wrap;
    }
    a:hover,
    a:focus-visible {
        background: var(--wash);
        color: var(--ink-blue);
    }
    @container workspace (max-width:780px) {
        .tree {
            grid-template-columns: 1fr;
            gap: 16px;
        }
        strong::before,
        strong::after {
            width: 1px;
            height: 16px;
            left: 50%;
            top: 100%;
        }
        strong::before {
            top: auto;
            bottom: 100%;
        }
    }
</style>
