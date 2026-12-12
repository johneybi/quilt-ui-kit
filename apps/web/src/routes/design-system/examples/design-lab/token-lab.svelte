<script lang="ts">
    import { untrack } from 'svelte';
    import { prefersReducedMotion } from 'svelte/motion';
    import Play from '@lucide/svelte/icons/play';
    import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
    import ArrowRight from '@lucide/svelte/icons/arrow-right';
    import Check from '@lucide/svelte/icons/check';
    import FileText from '@lucide/svelte/icons/file-text';
    import {
        scenes,
        controls,
        timingFields,
        curves,
        limits,
        trajectory,
        initialTokens,
        type Field,
        type Candidate,
        type Scene
    } from './motion-tokens';

    import PrimitiveStage from './primitive-stage.svelte';
    import { easingNames, type Primitive, type Foundation } from './motion-primitives';
    let {
        demo,
        foundation,
        compare = $bindable(),
        tokens = $bindable(),
        scene = $bindable(),
        speed = $bindable()
    }: {
        demo?: Primitive;
        foundation?: Foundation;
        compare: boolean;
        tokens: Candidate[];
        scene: Scene;
        speed: number;
    } = $props();
    let stages = $state<HTMLElement[]>([]);
    let revision = $state(0);
    const reduced = $derived(prefersReducedMotion.current);
    const profiles = $derived(
        tokens.slice(0, compare ? 2 : 1).map((token) => trajectory({ ...token }))
    );
    const files = ['프로젝트 개요', '디자인 가이드', '검토 기록'];
    const options = [...Object.keys(curves), '직접 설정', '스프링', '즉시'];
    const sides = ['A', 'B'];
    const graphHeight = $derived(Math.max(1.1, ...profiles.flatMap((p) => p.samples)));
    const bottom = $derived(Math.min(0, ...profiles.flatMap((p) => p.samples)));
    const y = (p: number) => 58 - (54 * (p - bottom)) / (graphHeight - bottom);
    const rows = $derived(
        demo ? (demo.sample === 'series' ? 5 : 1) : scene === '목록 진입' ? files.length : 1
    );
    let time = $state(0);
    let clock = $state<number>();
    let playing = $state(false);
    function stop() {
        if (clock !== undefined) cancelAnimationFrame(clock);
        playing = false;
    }
    function play(from: number) {
        stop();
        if (reduced || !timeline) {
            time = timeline;
            return;
        }
        const start = performance.now();
        playing = true;
        time = from;
        function frame(now: number) {
            time = Math.min(timeline, from + Math.max(0, now - start) * speed);
            if (time < timeline) clock = requestAnimationFrame(frame);
            else playing = false;
        }
        clock = requestAnimationFrame(frame);
    }
    function preset(i: number, values: Partial<Candidate>) {
        const token = tokens[i];
        const resetCurve =
            token.easing === '즉시' || (values.duration !== undefined && token.easing === '스프링');
        tokens[i] = { ...token, easing: resetCurve ? '감속' : token.easing, ...values };
        revision++;
    }
    function fields(token: Candidate): Field[] {
        if (!demo) return controls(scene, token.easing);
        const focus = foundation?.id;
        const timing = timingFields(token.easing);
        if (focus === 'spring') return [...timingFields('스프링'), ...demo.fields];
        if (focus === 'cubic-bezier') return [...timingFields('직접 설정'), ...demo.fields];
        if (focus === 'duration' && !timing.includes('duration'))
            return ['duration', ...timing, ...demo.fields];
        if (token.easing === '즉시') return [];
        return [...demo.fields, ...timing];
    }
    function total(i: number) {
        const token = tokens[i];
        return token.easing === '즉시'
            ? 0
            : token.delay + profiles[i].duration + (rows - 1) * token.stagger;
    }
    const timeline = $derived(compare ? Math.max(total(0), total(1)) : total(0));
    function plot(i: number, row: number) {
        const { duration, samples } = profiles[i];
        const top = y(1);
        if (!duration) return '0,' + top + ' 280,' + top;
        const start = tokens[i].delay + row * tokens[i].stagger;
        const points = samples.map((progress, j) => {
            const time = start + (duration * j) / (samples.length - 1);
            return (280 * time) / timeline + ',' + y(progress);
        });
        return ['0,' + y(0), ...points, '280,' + top].join(' ');
    }
    function frames(t: Candidate, samples: number[]): Keyframe[] {
        return samples.map((progress) => {
            const remaining = 1 - progress;
            if (scene === '선택 이동') return { transform: 'translateX(' + progress * 100 + '%)' };
            if (scene === '버튼 누름') {
                const amount = progress < 0.35 ? progress / 0.35 : remaining / 0.65;
                return { transform: 'scale(' + (1 + (t.scale / 100 - 1) * amount) + ')' };
            }
            return {
                transform:
                    'translateY(' +
                    t.distance * remaining +
                    'px) scale(' +
                    (1 + (t.scale / 100 - 1) * remaining) +
                    ')',
                opacity: Math.max(0, Math.min(1, 1 - (1 - t.opacity / 100) * remaining))
            };
        });
    }
    $effect(() => {
        void revision;
        if (demo) {
            void foundation;
            void profiles;
            void speed;
            void timeline;
            void reduced;
            untrack(() => play(0));
            return stop;
        }
        if (reduced) return;
        const current: Animation[] = [];
        for (const [i, token] of tokens.entries()) {
            const stage = stages[i];
            if (!profiles[i] || !stage || token.easing === '즉시') continue;
            const { samples, duration } = profiles[i];
            const keyframes = frames(token, samples);
            stage.querySelectorAll('[data-sample]').forEach((target, index) => {
                current.push(
                    target.animate(keyframes, {
                        duration: duration / speed,
                        delay: (token.delay + index * token.stagger) / speed,
                        fill: 'backwards'
                    })
                );
            });
        }
        return () => current.forEach((animation) => animation.cancel());
    });
</script>

<section class="token-lab" aria-label="모션 토큰 실험">
    <div class="toolbar">
        {#if !demo}<div class="segmented" role="group" aria-label="실험 장면">
                {#each scenes as option (option)}
                    <button aria-pressed={scene === option} onclick={() => (scene = option)}
                        >{option}</button
                    >
                {/each}
            </div>
        {:else}<div class="example">
                {#if foundation}<a href={'?view=motion&lab=primitives&primitive=' + demo.id}
                        >{demo.name} ↗</a
                    >{:else}{demo.label}{/if}
            </div>{/if}
        <div class="actions">
            <button aria-pressed={compare} class="compare" onclick={() => (compare = !compare)}
                >A/B 비교</button
            >
            <select aria-label="재생 속도" bind:value={speed}
                >{#each [0.25, 0.5, 1] as rate (rate)}<option value={rate}>{rate}×</option
                    >{/each}</select
            >
            <button class="play" disabled={reduced || !timeline} onclick={() => revision++}
                ><Play size={14} fill="currentColor" />{compare ? '동시 재생' : '재생'}</button
            >
            <button
                title="실험 초기화"
                aria-label="실험 초기화"
                onclick={() => {
                    tokens = initialTokens();
                    speed = 1;
                    scene = scenes[0];
                }}><RotateCcw size={16} /></button
            >
        </div>
    </div>
    {#if reduced}<p role="status">
            시스템 동작 감소가 켜져 있어 최종 상태와 설정 곡선을 표시합니다.
        </p>{/if}
    {#if demo}
        <div class="transport">
            <button
                disabled={reduced || !timeline}
                onclick={() => {
                    if (playing) stop();
                    else if (time >= timeline) time = 0;
                    else play(time);
                }}>{playing ? '일시 정지' : time >= timeline ? '첫 프레임' : '이어 보기'}</button
            >
            <input
                type="range"
                min="0"
                max={timeline || 1}
                value={Math.round(time)}
                disabled={!timeline || reduced}
                aria-label="재생 위치"
                oninput={(e) => {
                    stop();
                    time = e.currentTarget.valueAsNumber;
                }}
            />
            <output>{Math.round(time)} / {timeline} ms</output>
        </div>
    {/if}
    <div class="panels" class:single={!compare}>
        {#each sides.slice(0, compare ? 2 : 1) as side, i (side)}
            {@const token = tokens[i]}

            <section class="panel" aria-label={side + ' 토큰'}>
                <div class="bar">
                    {#if compare}<strong>{side}</strong>{/if}
                    <select aria-label={side + ' 가속도'} bind:value={tokens[i].easing}>
                        {#each options as option (option)}<option value={option}>{option}</option
                            >{/each}
                    </select>
                    <span class="time">총 {total(i)} ms</span>
                    {#if compare}<button
                            class="copy"
                            aria-label={side + ' 설정을 ' + sides[1 - i] + '에 복사'}
                            title={sides[1 - i] + '에 복사'}
                            onclick={() => (tokens[1 - i] = { ...token })}
                            >{side}<ArrowRight size={13} />{sides[1 - i]}</button
                        >
                    {/if}
                </div>
                <div class="stage" bind:this={stages[i]}>
                    {#if demo}
                        <PrimitiveStage {demo} {token} profile={profiles[i]} {time} />
                    {:else if scene === '목록 진입'}
                        <div class="files">
                            {#each files as file, index (file)}
                                <div data-sample class="file">
                                    <FileText size={17} />{file}<small>{[12, 8, 3][index]}쪽</small>
                                </div>
                            {/each}
                        </div>
                    {:else if scene === '토스트'}<div data-sample class="notice">
                            <Check size={17} />변경사항을 저장했어요
                        </div>
                    {:else if scene === '버튼 누름'}<button
                            data-sample
                            class="save"
                            onclick={() => revision++}>저장</button
                        >
                    {:else}
                        <div class="track" role="img" aria-label="전체에서 주문으로 선택 이동">
                            <span data-sample></span><b>전체</b><b>주문</b>
                        </div>
                    {/if}
                </div>
                <div class="config">
                    {#if foundation}
                        <div class="presets">
                            {#each foundation.presets as [name, values] (name)}
                                <button
                                    aria-pressed={Object.entries(values).every(
                                        ([key, value]) => token[key as keyof Candidate] === value
                                    )}
                                    onclick={() => preset(i, values)}>{name}</button
                                >
                            {/each}
                        </div>
                    {/if}
                    {#if foundation?.id === 'spring' && token.easing !== '스프링'}<p>
                            프리셋이나 슬라이더를 조절하면 스프링으로 전환합니다.
                        </p>
                    {:else if foundation?.id === 'cubic-bezier' && token.easing !== '직접 설정'}<p>
                            프리셋이나 슬라이더를 조절하면 직접 설정으로 전환합니다.
                        </p>{/if}
                    <div class="plot">
                        <svg
                            viewBox="0 0 280 62"
                            preserveAspectRatio="none"
                            role="img"
                            aria-label={side + ' 진행률 곡선'}
                        >
                            <line
                                x1="0"
                                x2="280"
                                y1={y(1)}
                                y2={y(1)}
                                stroke="var(--line)"
                                stroke-dasharray="3 4"
                            />
                            <line x1="0" x2="280" y1={y(0)} y2={y(0)} stroke="var(--line)" />
                            {#each Array.from({ length: token.stagger ? rows : 1 }, (_, j) => j) as row (row)}
                                <polyline
                                    points={plot(i, row)}
                                    fill="none"
                                    stroke="var(--blue)"
                                    opacity={1 - row * 0.17}
                                    stroke-width="2"
                                    vector-effect="non-scaling-stroke"
                                />
                            {/each}
                            {#if demo && timeline}<line
                                    x1={(280 * time) / timeline}
                                    x2={(280 * time) / timeline}
                                    y1="0"
                                    y2="58"
                                    stroke="var(--muted-foreground)"
                                />{/if}
                        </svg>
                        <div><small>0 ms</small><small>{timeline} ms</small></div>
                    </div>
                    {#each fields(token) as field (field)}
                        {@const [label, min, max, step, unit] = limits[field]}
                        <label
                            ><span
                                >{!demo && field === 'scale' && scene === '버튼 누름'
                                    ? '누름 배율'
                                    : label}<code>{field}</code></span
                            >
                            <input
                                type="range"
                                aria-label={side + ' ' + label}
                                {min}
                                {max}
                                {step}
                                value={tokens[i][field]}
                                oninput={(e) => {
                                    if (foundation?.id === 'spring') token.easing = '스프링';
                                    if (foundation?.id === 'cubic-bezier')
                                        token.easing = '직접 설정';
                                    if (
                                        field === 'duration' &&
                                        (token.easing === '스프링' || token.easing === '즉시')
                                    )
                                        token.easing = '감속';
                                    token[field] = e.currentTarget.valueAsNumber;
                                }}
                                aria-valuetext={token[field] + unit}
                            />
                            <output>{token[field]}{unit}</output></label
                        >
                    {:else}<p>이 장면의 최종 상태를 바로 표시합니다.</p>{/each}
                    {#if token.easing === '스프링'}<p>
                            강성, 감쇠, 질량과 초기 속도로 정착 시간을 계산합니다.
                        </p>{/if}
                    {#if token.easing !== '스프링' && token.easing !== '즉시'}
                        <code
                            >{token.easing === '직접 설정' ? 'Custom' : easingNames[token.easing]} ·
                            cubic-bezier({(token.easing === '직접 설정'
                                ? [token.x1, token.y1, token.x2, token.y2]
                                : curves[token.easing]
                            ).join(', ')})</code
                        >
                    {/if}
                </div>
            </section>
        {/each}
    </div>
</section>

<style>
    .token-lab {
        font-size: 13px;
        margin-top: 24px;
    }
    .toolbar,
    .actions,
    .segmented,
    .bar,
    .file,
    .notice,
    .plot div,
    button {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    .toolbar,
    .plot div {
        justify-content: space-between;
    }
    .toolbar,
    .actions,
    .segmented {
        flex-wrap: wrap;
    }
    .toolbar {
        gap: 12px;
        margin-bottom: 14px;
    }
    button,
    select {
        height: 34px;
        border-radius: 9px;
        padding: 0 10px;
        cursor: pointer;
        background: transparent;
        font-weight: 550;
        color: var(--foreground);
        font-size: 13px;
    }
    select {
        border: 1px solid var(--line);
        background: var(--background);
    }
    .segmented {
        background: var(--chrome-soft);
        border-radius: 12px;
        padding: 3px;
        gap: 2px;
    }
    .segmented button {
        color: var(--muted-foreground);
    }
    .segmented [aria-pressed='true'] {
        color: var(--foreground);
        background: var(--surface-solid);
        box-shadow: var(--panel-shadow);
    }
    button:hover {
        background: var(--wash);
    }
    button:disabled {
        opacity: 0.55;
        cursor: default;
    }
    .play,
    .save {
        background: var(--ink-blue);
        color: var(--background);
    }
    .play:hover,
    .save:hover {
        background: var(--ink-blue);
        filter: brightness(0.94);
    }
    .panels {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
        align-items: start;
    }
    .panel {
        min-width: 0;
        border: 1px solid var(--line);
        border-radius: 17px;
        overflow: hidden;
    }
    .bar {
        padding: 12px;
        gap: 8px;
        flex-wrap: wrap;
    }
    .bar strong {
        display: grid;
        place-items: center;
        height: 26px;
        width: 26px;
        border-radius: 8px;
        color: var(--ink-blue);
        background: var(--wash);
    }
    .bar select {
        border: none;
        padding-inline: 2px;
    }
    .time,
    small,
    p,
    code {
        font-size: 12px;
        color: var(--muted-foreground);
    }
    .time {
        margin-left: auto;
        font-variant-numeric: tabular-nums;
    }
    .copy {
        padding-inline: 6px;
        gap: 3px;
        font-size: 12px;
    }
    .stage {
        height: 208px;
        display: grid;
        place-items: center;
        background: var(--chrome-soft);
        padding: 18px;
        overflow: hidden;
        border-block: 1px solid var(--line);
    }
    .files {
        width: min(100%, 276px);
        display: grid;
        gap: 7px;
    }
    .file {
        border-radius: 11px;
        background: var(--surface-solid);
        padding: 12px 15px;
        box-shadow: var(--panel-shadow);
        font-weight: 550;
    }
    .file small {
        margin-left: auto;
    }
    .file :global(svg) {
        color: var(--ink-blue);
    }
    .notice {
        padding: 13px 17px;
        background: var(--foreground);
        color: var(--background);
        border-radius: 12px;
        box-shadow: var(--overlay-shadow);
    }
    .save {
        padding: 0 30px;
        height: 42px;
    }
    .track {
        display: grid;
        grid-template-columns: 1fr 1fr;
        position: relative;
        width: min(100%, 212px);
        text-align: center;
        background: var(--surface-solid);
        border-radius: 12px;
        padding: 4px;
    }
    .track span {
        position: absolute;
        inset: 4px auto 4px 4px;
        width: calc(50% - 4px);
        border-radius: 9px;
        background: var(--wash);
        transform: translateX(100%);
    }
    .track b {
        position: relative;
        padding: 9px;
    }
    .config {
        display: grid;
        gap: 14px;
        padding: 16px 20px 22px;
    }
    .plot svg {
        width: 100%;
        height: 62px;
        display: block;
    }
    .config label {
        display: grid;
        grid-template-columns: 94px 1fr 62px;
        align-items: center;
        gap: 6px;
    }
    code {
        display: block;
        font-size: 11px;
    }
    input {
        accent-color: var(--blue);
        width: 100%;
        min-width: 0;
        cursor: pointer;
        height: 28px;
    }
    output {
        text-align: right;
        font-variant-numeric: tabular-nums;
        font-weight: 600;
    }
    p {
        margin: 0 0 10px;
    }
    :focus-visible {
        outline: 2px solid var(--blue);
        outline-offset: 2px;
    }
    @container workspace (max-width:730px) {
        .panels {
            grid-template-columns: minmax(0, 1fr);
        }
        .segmented button {
            font-size: 12px;
            padding: 0 7px;
        }
        .config {
            padding: 14px;
        }
        .config label {
            grid-template-columns: 86px 1fr 55px;
        }
    }
    .panels.single {
        grid-template-columns: minmax(0, 1fr);
    }
    .single .panel {
        display: grid;
        grid-template-columns: minmax(0, 1.15fr) minmax(310px, 1fr);
        grid-template-rows: auto 1fr;
    }
    .single .stage {
        grid-area: 1/1/3/2;
        height: auto;
        min-height: 320px;
        border: 0;
        border-right: 1px solid var(--line);
    }
    .single .bar {
        padding: 14px 20px;
        border-bottom: 1px solid var(--line);
    }
    .single .config {
        align-content: start;
    }
    .example {
        font-size: 14px;
        font-weight: 550;
    }
    .example a {
        color: var(--ink-blue);
    }
    .presets,
    .transport {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
    }
    .presets button,
    .compare {
        border: 1px solid var(--line);
    }
    .compare[aria-pressed='true'],
    .presets [aria-pressed='true'] {
        background: var(--wash);
        color: var(--ink-blue);
        border-color: transparent;
    }
    .transport {
        margin-bottom: 12px;
        gap: 12px;
    }
    .transport input {
        flex: 1;
    }
    .transport output {
        font-size: 12px;
        color: var(--muted-foreground);
    }
    .transport button {
        min-width: 80px;
        justify-content: center;
        background: var(--chrome-soft);
    }
    code {
        overflow-wrap: anywhere;
    }
    @container workspace (max-width:730px) {
        .single .panel {
            display: block;
        }
        .single .stage {
            min-height: 210px;
            border: 0;
        }
        .actions {
            gap: 4px;
        }
        .actions button,
        .actions select {
            padding: 0 7px;
            font-size: 12px;
        }
        .transport {
            gap: 6px;
        }
    }
</style>
