<script lang="ts">
    import type { Playback } from './playback';
    let { name, player }: { name: string; player: Playback } = $props();
    import photo from '$lib/assets/operator.jpg';
    import logo from '$lib/assets/logo.svg';
    let active = $state(false),
        index = $state(0),
        position = $state(18),
        preview = $state(18),
        captions = $state(true),
        controls = $state(true),
        focus = $state(false),
        offset = $state(0),
        zoom = $state(1),
        selected = $state(0);
    let origin = 0,
        start = 0;
    function hide() {
        player.after(1600, () => {
            if (!focus) controls = false;
        });
    }
    function pan(target: number) {
        const from = offset,
            scale = zoom;
        player.tween((t) => {
            offset = from + (target - from) * t;
            zoom = scale + ((target ? 1.65 : 1) - scale) * t;
        });
    }
    export function run() {
        active = !active;
        switch (name) {
            case '갤러리 이동':
                index = 1 - index;
                break;
            case '동영상 탐색':
                position = preview = active ? 45 : 18;
                break;
            case '재생 제어 숨김':
                controls = true;
                hide();
                break;
            case '지도 카메라 이동':
            case '캔버스 맞춤':
                pan(active ? -48 : 0);
                break;
        }
    }
</script>

<div class="paper stack">
    {#if ['지도 카메라 이동', '마커 군집 해제', '캔버스 맞춤'].includes(name)}
        <div
            class="map"
            role="group"
            aria-label="공간 탐색"
            onpointerdown={(e) => {
                if ((e.target as Element).closest('button')) return;
                player.cancel('motion');
                e.currentTarget.setPointerCapture(e.pointerId);
                origin = e.clientX;
                start = offset;
            }}
            onpointermove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId))
                    offset = Math.min(100, Math.max(-100, start + e.clientX - origin));
            }}
        >
            <div
                class="map-content"
                style:transform={'translateX(' + offset + 'px) scale(' + zoom + ')'}
            >
                {#if name === '마커 군집 해제'}
                    {#each ['공원', '역', '서점'] as place, i (place)}<button
                            class="marker change"
                            style:z-index={selected === i ? 2 : 1}
                            style:transform={'translate(' +
                                (active ? (i - 1) * 64 : 0) +
                                'px,' +
                                (active && i === 1 ? -44 : 0) +
                                'px)'}
                            onclick={() => {
                                selected = i;
                                active = true;
                            }}>{active ? place : '3곳'}</button
                        >{/each}
                {:else}<span class="pill">{name === '캔버스 맞춤' ? '프레임 A' : '서울역'}</span
                    >{/if}
            </div>
        </div>
        <small
            >{name === '마커 군집 해제'
                ? '선택 · ' + ['공원', '역', '서점'][selected]
                : Math.round(zoom * 100) + '%'}</small
        >
        <button onclick={run}>{active ? '돌아가기' : '확대'}</button>
    {:else if name === '이미지 선명화' || name === '갤러리 이동'}
        <div class="frame">
            {#key index}<img
                    class="slide"
                    class:blur={name === '이미지 선명화' && !active}
                    style:--direction={index ? 1 : -1}
                    src={index ? logo : photo}
                    alt={'사진 ' + (index + 1)}
                />{/key}
        </div>
        <button onclick={run}
            >{name === '이미지 선명화'
                ? active
                    ? '미리보기'
                    : '원본 보기'
                : index
                  ? '← 이전'
                  : '다음 →'}</button
        >
    {:else}
        <div
            class="frame change"
            class:expanded={active && name === '전체 화면 복귀'}
            role="group"
            aria-label="재생 모형"
            onpointermove={() => {
                if (name === '재생 제어 숨김') {
                    controls = true;
                    hide();
                }
            }}
            onfocusin={() => (focus = true)}
            onfocusout={() => {
                focus = false;
                if (name === '재생 제어 숨김') hide();
            }}
        >
            <img
                class="change"
                style:transform={'scale(' + (1 + preview / 120) + ')'}
                src={photo}
                alt="재생 장면"
            />
            {#if controls}<button class="enter caption" onclick={() => (captions = !captions)}
                    >자막 {captions ? '켜짐' : '꺼짐'} · {preview}초</button
                >{/if}
        </div>
        <input
            type="range"
            min="0"
            max="60"
            aria-label="재생 위치"
            bind:value={preview}
            onchange={() => (position = preview)}
        />
        <button onclick={run}
            >{name === '전체 화면 복귀'
                ? active
                    ? '축소'
                    : '확대'
                : name === '재생 제어 숨김'
                  ? '제어 표시'
                  : '구간 이동'} · {position}초</button
        >
    {/if}
</div>

<style>
    .frame,
    .map {
        height: 154px;
        border-radius: 12px;
        position: relative;
        overflow: hidden;
        background: var(--wash);
    }
    .frame img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition:
            filter var(--timing),
            transform var(--timing);
    }
    .frame img[src$='.svg'] {
        object-fit: contain;
    }
    .blur {
        filter: blur(10px);
    }
    .expanded {
        height: 256px;
    }
    .caption {
        position: absolute;
        bottom: 12px;
        left: 12px;
    }
    .map {
        touch-action: none;
        background: repeating-linear-gradient(35deg, var(--wash) 0 24px, var(--paper) 24px 28px);
    }
    .map-content {
        height: 100%;
        display: grid;
        place-items: center;
    }
    .marker {
        position: absolute;
    }
    .map-content span {
        margin-left: 70px;
        background: var(--paper);
    }
</style>
