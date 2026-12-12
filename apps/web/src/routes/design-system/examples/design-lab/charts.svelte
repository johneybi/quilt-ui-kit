<script lang="ts">
    import type { PreviewProps } from './previews';
    import Marker from './marker.svelte';
    import Keycap from './keycap.svelte';
    import { Avatar } from '$lib/components/ui/avatar';
    import ArrowUp from '@lucide/svelte/icons/arrow-up';
    import ArrowDown from '@lucide/svelte/icons/arrow-down';
    let { name, variant, contextual }: PreviewProps = $props();
    const tones = ['var(--blue)', 'var(--success)', 'var(--warning)'];
    const labels = ['검색', '추천', '직접'];
    const shares = [48, 32, 20];
    const days = ['월', '화', '수', '목', '금', '토', '일'];
    const values = [32, 50, 41, 64, 59, 75, 86];
    const forecast = $derived(name === '예측 구간');
    const series = $derived(values.map((v, i) => 12 + i * 40 + ',' + (104 - v)));
    let point = $state(3);
    let amount = $state(68);
    let selected = $state(0);
    let table = $state(false);
    const showTable = $derived(name === '차트 대체 표현' && variant === 0 ? !table : table);
    function move(e: PointerEvent) {
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        point = Math.min(
            6,
            Math.max(0, Math.round((((e.clientX - rect.left) / rect.width) * 264 - 12) / 40))
        );
    }
</script>

{#if name === '범례 마커'}
    <div class="center">
        {#each tones as color, i (color)}<Marker {color} {variant} />{#if contextual}<small
                    >{labels[i]}</small
                >{/if}{/each}
    </div>
{:else if name === '요약 통계 띠'}
    <div class={variant === 2 ? 'stack' : variant === 1 ? 'spread tint rounded-xl p-3' : 'spread'}>
        {#each ['주문', '결제', '환불'] as label, i (label)}<div>
                <small>{label}</small>
                <h4>{[321, 305, 16][i]}건</h4>
            </div>{/each}
    </div>
    {#if contextual}<p>최근 7일 · 주문 기준</p>{/if}
{:else if name === '증감 표시'}
    <div class="center">
        {#each [12.4, -3.6, 0] as delta (delta)}
            <span
                class="change"
                class:negative-delta={delta < 0}
                class:zero={delta === 0}
                class:filled={variant === 0}
            >
                {#if variant === 1 && delta !== 0}{#if delta > 0}<ArrowUp
                            size={14}
                        />{:else}<ArrowDown size={14} />{/if}{:else if delta > 0}+{/if}{variant ===
                1
                    ? Math.abs(delta)
                    : delta}%</span
            >
        {/each}
    </div>
    <small>{contextual ? '주문 · 매출 · 방문자 순' : '지난주 대비'}</small>
{:else if name === '미니 막대 묶음'}
    <div class="plot bars" class:thin={variant === 2}>
        {#each values as value, i (value)}
            <button
                aria-label={days[i] + '요일 ' + value + '건'}
                aria-pressed={point === i}
                onclick={() => (point = i)}
                ><span class:straight={variant === 1} style:height={value + '%'}></span>{days[
                    i
                ]}</button
            >{/each}
    </div>
    <output>{days[point]}요일 · {values[point]}건</output>
    {#if contextual}<p>최근 7일 주문 수</p>{/if}
{:else if name === '가로 막대' || name === '목표 대비 실적'}
    {@const target = name === '목표 대비 실적'}
    {#each [92, 73, 48] as value, i (value)}
        <div>
            <div class="row">
                <div class="cluster">
                    {#if target}<Avatar size="sm" name={['민서', '지호', '유진'][i]} />{[
                            '민서',
                            '지호',
                            '유진'
                        ][i]}{:else}{labels[i]}{/if}
                </div>
                <output>{value}{target ? '%' : '건'}</output>
            </div>
            <div class="meter"><span style:width={value + '%'}></span></div>
        </div>
    {/each}
    {#if contextual}<p>{target ? '목표 · 1인당 100건' : '채널 합계 · 213건'}</p>{/if}
{:else if name === '도넛 차트' || name === '누적 구간 막대'}
    {#if name === '도넛 차트'}
        <div class="plot donut" style:--gap-angle={variant === 2 ? '4deg' : '0deg'}>
            <div class:thin-ring={variant === 1}>
                <strong>{shares[selected]}%</strong><small>{labels[selected]}</small>
            </div>
        </div>
    {:else}
        <div class="meter plot" class:separated={variant === 1}>
            {#each shares as share, i (share)}<span
                    style:width={share + '%'}
                    style:background={tones[i]}
                ></span>{/each}
        </div>
        <output>{labels[selected]} · {shares[selected]}%</output>{/if}
    <div class="center">
        {#each labels as label, i (label)}<button
                aria-pressed={selected === i}
                onclick={() => (selected = i)}><Marker color={tones[i]} {variant} />{label}</button
            >{/each}
    </div>
    {#if contextual}<small>전체 1,000회 · {labels[selected]} {shares[selected] * 10}회</small>{/if}
{:else if name === '게이지' || name === '수준 미터' || name === '저장 용량 요약'}
    {#if name === '게이지'}
        <div class="plot gauge">
            <svg viewBox="0 0 200 106" aria-hidden="true">
                {#each [false, true] as live (live)}
                    <path
                        d="M 12 96 A 88 88 0 0 1 188 96"
                        pathLength="100"
                        fill="none"
                        stroke={live ? 'var(--blue)' : 'var(--line)'}
                        stroke-linecap="round"
                        stroke-dasharray={live ? amount + ' 100' : undefined}
                        opacity={live && !amount ? 0 : 1}
                        stroke-width={[12, 18, 6][variant]}
                    />
                {/each}</svg
            ><output>{amount}점</output>
        </div>
    {:else}
        <div class="spread">
            <strong>{name === '저장 용량 요약' ? 'Basic · 100 GB' : '재고'}</strong><output
                >{amount}{name === '저장 용량 요약' ? ' GB' : '%'}</output
            >
        </div>
        <div class="meter" class:segmented={variant === 1}>
            <span
                style:width={amount + '%'}
                style:background={amount >= 85 ? 'var(--warning)' : 'var(--blue)'}
            ></span>
        </div>
    {/if}
    <input aria-label="수치 조절" type="range" min="0" max="100" bind:value={amount} />
    {#if contextual}<p>
            {name === '게이지'
                ? '100점 기준'
                : name === '저장 용량 요약'
                  ? 100 - amount + ' GB 남음'
                  : amount >= 85
                    ? '보관 한도 임박'
                    : '보관 가능'}
        </p>{/if}
{:else if name === '색상 견본'}
    <div class={variant === 2 ? 'stack' : 'cluster'}>
        {#each ['--background', '--surface-panel', '--surface-overlay', '--neutral-500'] as token, i (token)}
            <button
                class="swatch"
                aria-label={token}
                aria-pressed={selected === i}
                onclick={() => (selected = i)}
                ><Marker
                    color={'var(' + token + ')'}
                    {variant}
                />{#if variant === 2}{token}{/if}</button
            >
        {/each}
    </div>
    <strong>{['배경', '패널', '오버레이', '뉴트럴'][selected]}</strong>
    {#if contextual}<small
            >{['--background', '--surface-panel', '--surface-overlay', '--neutral-500'][
                selected
            ]}</small
        >{/if}
{:else}
    <div class="spread">
        <strong>{days[point]}요일{forecast && point > 4 ? ' 예상' : ''}</strong><output
            >{values[point]}건</output
        >
    </div>
    {#if showTable}
        <table>
            <caption>요일별 주문 건수</caption><tbody>
                {#each days as day, i (day)}<tr
                        ><th scope="row">{day}{forecast && i > 4 ? ' (예상)' : ''}</th><td
                            >{values[i]}건</td
                        ></tr
                    >{/each}
            </tbody>
        </table>
    {:else}
        <div
            class="plot chart"
            role="slider"
            tabindex="0"
            aria-label="요일 선택"
            aria-valuemin="0"
            aria-valuemax="6"
            aria-valuenow={point}
            aria-valuetext={days[point] + '요일 ' + values[point] + '건'}
            onpointermove={move}
            onpointerdown={move}
            onkeydown={(e) => {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') point = Math.max(0, point - 1);
                else if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
                    point = Math.min(6, point + 1);
                else if (e.key === 'Home') point = 0;
                else if (e.key === 'End') point = 6;
                else return;
                e.preventDefault();
            }}
        >
            <svg viewBox="0 0 264 114" aria-hidden="true">
                {#each [24, 64, 104] as y (y)}<path
                        d={'M 12 ' + y + ' h240'}
                        stroke="var(--line)"
                    />{/each}
                {#if variant === 1}<polygon
                        points={'12,104 ' + series.join(' ') + ' 252,104'}
                        fill="var(--wash)"
                    />{/if}
                {#if forecast}<rect x="172" y="3" width="80" height="101" fill="var(--wash)" />
                    <polyline
                        points={series.slice(4).join(' ')}
                        fill="none"
                        stroke="var(--warning)"
                        stroke-width="2.5"
                        stroke-dasharray="4 4"
                    />{/if}
                <polyline
                    fill="none"
                    stroke="var(--blue)"
                    stroke-width="2.5"
                    stroke-linejoin="round"
                    stroke-dasharray={variant === 2 ? '6 3' : undefined}
                    points={series.slice(0, forecast ? 5 : 7).join(' ')}
                />
                <path
                    d={'M ' + (12 + point * 40) + ' 4 v100'}
                    stroke="var(--muted-foreground)"
                    stroke-dasharray="3 3"
                />
                <circle
                    cx={12 + point * 40}
                    cy={104 - values[point]}
                    r="5"
                    fill="var(--ink-blue)"
                    stroke="var(--surface-solid)"
                    stroke-width="2"
                />
            </svg>
            {#if name === '데이터 포인트 탐색'}<span
                    class="hint"
                    style:left={Math.min(85, Math.max(15, (12 + point * 40) / 2.64)) + '%'}
                    >{values[point]}건</span
                >{/if}
            <div class="spread">
                {#each days as day (day)}<small>{day}</small>{/each}
            </div>
        </div>
    {/if}
    {#if name === '데이터 포인트 탐색'}<div class="center">
            <Keycap label="←" {variant} /><Keycap label="→" {variant} /><small>요일 이동</small>
        </div>{/if}
    {#if forecast}<small>월~금 실적 · 토~일 예상</small>{/if}
    {#if contextual}<p>
            월요일 32건에서 일요일 86건으로 증가{forecast ? '할 전망이에요.' : '했어요.'}
        </p>{/if}
    <button aria-pressed={showTable} onclick={() => (table = !table)}
        >{showTable ? '차트 보기' : '표 보기'}</button
    >
{/if}

<style>
    .change {
        display: inline-flex;
        align-items: center;
        color: var(--ink-blue);
        font-weight: 650;
        font-variant-numeric: tabular-nums;
    }
    .negative-delta {
        color: var(--destructive);
    }
    .zero {
        color: var(--muted-foreground);
    }
    .filled {
        padding: 4px 7px;
        background: color-mix(in srgb, currentColor 10%, transparent);
        border-radius: 8px;
    }
    .bars {
        display: flex;
        height: 136px;
        gap: 5px;
    }
    .bars button {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: end;
        padding: 0;
        background: none;
        font-size: 12px;
        color: var(--muted-foreground);
    }
    .bars span {
        width: 90%;
        background: var(--wash);
        border-radius: 6px 6px 0 0;
    }
    .bars span.straight {
        border-radius: 0;
    }
    .thin span {
        width: 40%;
    }
    .bars [aria-pressed='true'] span {
        background: var(--blue);
    }
    .meter.plot span {
        border-radius: 0;
    }
    .separated {
        gap: 4px;
    }
    .donut {
        width: 148px;
        aspect-ratio: 1;
        border-radius: 50%;
        justify-self: center;
        display: grid;
        place-items: center;
        background: conic-gradient(
            var(--blue) 0 48%,
            transparent 48% calc(48% + var(--gap-angle)),
            var(--success) 0 80%,
            transparent 80% calc(80% + var(--gap-angle)),
            var(--warning) 0 calc(100% - var(--gap-angle)),
            transparent 0
        );
    }
    .donut div {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        width: 68%;
        aspect-ratio: 1;
        border-radius: 50%;
        background: var(--surface-solid);
        font-size: 22px;
    }
    .donut .thin-ring {
        width: 84%;
    }
    .gauge {
        width: min(100%, 182px);
        position: relative;
        justify-self: center;
    }
    .gauge output {
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        font-size: 23px;
    }
    .segmented {
        mask: repeating-linear-gradient(to right, black 0 9%, transparent 9% 10%);
    }
    .chart {
        position: relative;
        touch-action: pan-y;
        cursor: crosshair;
    }
    .chart svg,
    .gauge svg {
        width: 100%;
    }
    .chart .spread {
        padding-inline: 3%;
    }
    .hint {
        position: absolute;
        top: -10px;
        transform: translateX(-50%);
        font-size: 11px;
        background: var(--foreground);
        color: var(--background);
        padding: 4px 7px;
        border-radius: 7px;
        white-space: nowrap;
    }
    .swatch :global([data-marker]) {
        width: 24px;
        height: 24px;
        box-shadow: inset 0 0 0 1px var(--line);
    }
    :global([data-v='1']) .swatch :global([data-marker]) {
        width: 36px;
        height: 36px;
    }
    td {
        text-align: right;
    }
    th {
        text-align: left;
    }
    tr {
        border-bottom: 1px solid var(--line);
    }
</style>
