<script module lang="ts">
    import markdown from '../../../../../../../docs/quilt_motion_patterns.md?raw';
    import { scenes, type Scene } from './motion-tokens';
    const groups = markdown
        .split(/^## /m)
        .slice(1)
        .map((block) => {
            const lines = block.trim().split(/\r?\n/);
            const meta = (label: string) =>
                lines.find((line) => line.startsWith(label + ' · '))?.slice(label.length + 3);
            const scene = scenes.find((s) => s === meta('비교 장면'));
            if (!scene) throw new Error('비교 장면 확인: ' + lines[0]);
            const items = lines
                .filter((line) => line.startsWith('|'))
                .slice(2)
                .map((line) => {
                    const [name, usage, question, related] = line
                        .slice(1, -1)
                        .split('|')
                        .map((cell) => cell.trim());
                    return { name, usage, question, related };
                });
            return {
                name: lines[0],
                tokens: meta('토큰 후보'),
                reduce: meta('동작 감소'),
                scene,
                items
            };
        });
    const count = groups.reduce((sum, g) => sum + g.items.length, 0);
</script>

<script lang="ts">
    import { goto } from '$app/navigation';
    import { tick } from 'svelte';
    import { prefersReducedMotion } from 'svelte/motion';
    import Preview from './patterns/preview.svelte';
    import type { Candidate } from './motion-tokens';
    let {
        compare = $bindable(),
        pattern,
        tokens,
        speed,
        url,
        scene = $bindable(),
        query = $bindable(),
        category = $bindable()
    }: {
        compare: boolean;
        pattern: string | null;
        tokens: Candidate[];
        speed: number;
        url: (name: string) => string;
        scene: Scene;
        query: string;
        category: string;
    } = $props();
    const words = $derived(query.trim().toLowerCase().split(/\s+/));
    const results = $derived(
        groups
            .filter((g) => !category || category === g.name)
            .map((g) => ({
                ...g,
                items: g.items.filter((item) => {
                    const text = [g.name, g.tokens, g.reduce, ...Object.values(item)]
                        .join(' ')
                        .toLowerCase();
                    return words.every((word) => text.includes(word));
                })
            }))
            .filter((g) => g.items.length)
    );
    const all = $derived(results.flatMap((g) => g.items));
    const selected = $derived(groups.flatMap((g) => g.items).find((item) => item.name === pattern));
    const group = $derived(groups.find((g) => g.items.some((item) => item.name === pattern)));
    const index = $derived(all.findIndex((item) => item.name === pattern));
    let revision = $state(0);
    let previews: Preview[] = [];
    const href = (name: string) => '?view=motion&lab=patterns&pattern=' + encodeURIComponent(name);
    async function replay() {
        const version = ++revision;
        await tick();
        if (revision === version) previews.forEach((preview) => preview?.run());
    }
</script>

{#if selected && group}
    <div class="toolbar">
        <a href="?view=motion&lab=patterns">← 목록</a>
        <select
            aria-label="패턴 선택"
            value={selected.name}
            onchange={(e) => goto(href(e.currentTarget.value))}
        >
            {#each results as g (g.name)}<optgroup label={g.name}
                    >{#each g.items as item (item.name)}<option>{item.name}</option
                        >{/each}</optgroup
                >{/each}
        </select>
        <span>{index + 1} / {all.length}</span>
        {#if index > 0}<a href={href(all[index - 1].name)}>이전</a>{/if}
        {#if index < all.length - 1}<a href={href(all[index + 1].name)}>다음</a>{/if}
    </div>
    <div class="headline">
        <div>
            <small>{group.name}</small>
            <h2>{selected.name}</h2>
            <p>{selected.usage}</p>
        </div>
        <button aria-pressed={compare} onclick={() => (compare = !compare)}>A/B 비교</button>
        <button class="replay" onclick={replay}>{compare ? '동시 재생' : '재생'} · {speed}×</button
        ><button onclick={() => revision++}>초기화</button>
    </div>
    {#key selected.name + ':' + revision}
        <div class="previews" class:single={!compare}>
            {#each tokens.slice(0, compare ? 2 : 1) as token, i (i)}<Preview
                    name={selected.name}
                    {token}
                    {speed}
                    side={compare ? (i ? 'B' : 'A') : ''}
                    bind:this={previews[i]}
                />{/each}
        </div>
    {/key}
    <div class="meta">
        <div><strong>{selected.question}</strong><br />동작 감소 · {group.reduce}</div>
        <a
            href={'?view=motion&lab=tokens&pattern=' + encodeURIComponent(selected.name)}
            onclick={() => (scene = group.scene)}>토큰 조절 →</a
        >
    </div>
    {#if prefersReducedMotion.current}<p role="status">시스템 동작 감소 적용 중</p>{/if}
    <p class="note">
        시안을 직접 조작하거나 처음부터 동시 재생할 수 있습니다. 각 동작에 필요한 토큰만 적용하며
        요청, 데이터, 기기 상태는 예시로 재현합니다.
    </p>
{:else}
    <div class="toolbar">
        <input
            type="search"
            aria-label="패턴 검색"
            placeholder="패턴, 사용 상황, 토큰 검색"
            bind:value={query}
        />
        <select aria-label="패턴 분류" bind:value={category}>
            <option value="">전체 분류 ({groups.length})</option>
            {#each groups as group (group.name)}<option>{group.name}</option>{/each}
        </select>
        <span role="status">{results.reduce((sum, g) => sum + g.items.length, 0)} / {count}개</span>
    </div>
    {#each results as group, i (group.name)}
        <details open={!!category || !!query.trim() || i === 0}>
            <summary>{group.name} <small>{group.items.length}</small></summary>
            <div class="meta">
                <div>토큰 후보 · {group.tokens}<br />동작 감소 · {group.reduce}</div>
                <a href="?view=motion&lab=tokens" onclick={() => (scene = group.scene)}
                    >{group.scene} 실험 →</a
                >
            </div>
            <ul>
                {#each group.items as item (item.name)}
                    <li>
                        <div>
                            <a class="open" href={href(item.name)}
                                ><strong>{item.name}</strong> ↗</a
                            >
                            <p>{item.usage}</p>
                        </div>
                        <div>{item.question}</div>
                        <div class="links">
                            <a href={href(item.name)} aria-label={item.name + ' 재생'}>▷ 재생</a
                            >{#if item.related !== '—'}<a href={url(item.related)}
                                    >관련 시안 · {item.related}</a
                                >{/if}
                        </div>
                    </li>
                {/each}
            </ul>
        </details>
    {:else}
        <button
            onclick={() => {
                query = '';
                category = '';
            }}>검색 조건 지우기</button
        >
    {/each}
{/if}

<style>
    .toolbar,
    .meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        font-size: 13px;
        color: var(--muted-foreground);
    }
    .toolbar {
        margin: 24px 0 14px;
    }
    input,
    select {
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--background);
        height: 38px;
        color: var(--foreground);
        padding: 0 12px;
        min-width: 0;
    }
    input {
        flex: 1 1 220px;
    }
    details {
        border-top: 1px solid var(--line);
    }
    summary {
        cursor: pointer;
        font-size: 16px;
        font-weight: 650;
        padding: 18px 0;
    }
    small {
        margin-left: 6px;
        color: var(--muted-foreground);
    }
    .meta {
        background: var(--chrome-soft);
        border-radius: 12px;
        line-height: 1.8;
        justify-content: space-between;
        padding: 12px 16px;
    }
    li {
        display: grid;
        grid-template-columns: 32% 1fr 22%;
        align-items: center;
        gap: 14px;
        padding: 16px;
        font-size: 14px;
        line-height: 1.55;
        word-break: keep-all;
        overflow-wrap: anywhere;
    }
    li + li {
        border-top: 1px solid var(--line);
    }
    p {
        color: var(--muted-foreground);
        font-size: 13px;
        margin-top: 3px;
    }
    a,
    button {
        font-size: 13px;
        font-weight: 550;
        color: var(--blue);
        cursor: pointer;
        justify-self: end;
    }
    a:hover,
    button:hover {
        text-decoration: underline;
    }
    @container workspace (max-width:700px) {
        li {
            grid-template-columns: 1fr;
            gap: 6px;
            padding: 16px 4px;
        }
        a {
            justify-self: start;
        }
    }
    .headline,
    .previews {
        display: flex;
        align-items: center;
        gap: 16px;
        margin: 22px 0;
        flex-wrap: wrap;
    }
    .headline > div {
        flex: 1 1 230px;
    }
    .headline h2 {
        font-size: 20px;
        font-weight: 650;
    }
    .headline p,
    .note {
        font-size: 13px;
        color: var(--muted-foreground);
        margin-top: 8px;
    }
    .previews {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        align-items: start;
    }
    .replay {
        padding: 10px 16px;
        background: var(--blue);
        color: white;
        border-radius: 10px;
    }
    .open {
        font-size: 14px;
        color: var(--foreground);
    }
    .links {
        display: grid;
        gap: 5px;
    }
    @container workspace (max-width:720px) {
        .previews {
            grid-template-columns: 1fr;
        }
    }
    .previews.single {
        grid-template-columns: minmax(0, 1fr);
    }
    button[aria-pressed='true'] {
        background: var(--wash);
        padding: 8px;
        border-radius: 8px;
    }
</style>
