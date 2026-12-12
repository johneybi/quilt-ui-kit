import { curves, type Candidate, type Field } from './motion-tokens';

type Sample = 'tile' | 'pair' | 'line' | 'number' | 'series' | 'ring';
type Paint = (p: number, t: Candidate, index: number) => string;

function primitive(
    group: string,
    name: string,
    label: string,
    fields: Field[],
    paint: Paint,
    sample: Sample = 'tile'
) {
    return {
        group,
        name,
        label,
        fields,
        paint,
        sample,
        id: name.toLowerCase().replaceAll(' ', '-')
    };
}
export type Primitive = ReturnType<typeof primitive>;
const transform = (value: string) => 'transform:' + value;
const move = (x: number, y: number) => transform('translate(' + x + 'px,' + y + 'px)');
const scale = (factor: number) => transform('scale(' + factor + ')');
const fade = (p: number, t: Candidate) => 'opacity:' + (1 - (1 - t.opacity / 100) * (1 - p));
const wave = (p: number) => Math.sin(Math.PI * Math.max(0, Math.min(1, p)));
const angle = (degrees: number) => (degrees * Math.PI) / 180;
const origin: Field[] = ['originX', 'originY'];
const resize: Field[] = ['scale', ...origin];
const rotation: Field[] = ['rotation', ...origin];
const directions = [
    ['Left', '왼쪽', -1, 0],
    ['Right', '오른쪽', 1, 0],
    ['Up', '위쪽', 0, -1],
    ['Down', '아래쪽', 0, 1]
] as const;
function shadow(h: number) {
    return 'box-shadow:0 ' + h + 'px ' + Math.max(0, h * 2) + 'px rgb(20 44 85 / 24%)';
}
export const primitives = [
    primitive('투명도', 'Fade In', '서서히 나타나기', ['opacity'], fade),
    primitive('투명도', 'Fade Out', '서서히 사라지기', ['opacity'], (p, t) => fade(1 - p, t)),
    primitive(
        '투명도',
        'Crossfade',
        '두 면의 투명도 교차',
        ['opacity'],
        (p, t, i) => fade(i ? p : 1 - p, t),
        'pair'
    ),
    primitive('투명도', 'Blink', '한 번 흐려졌다 복원', ['opacity'], (p, t) =>
        fade(1 - wave(p), t)
    ),
    primitive('위치', 'Move', '방향과 거리만큼 이동', ['distance', 'angle'], (p, t) =>
        move(t.distance * p * Math.cos(angle(t.angle)), t.distance * p * Math.sin(angle(t.angle)))
    ),
    ...directions.flatMap(([dir, label, x, y]) => [
        primitive(
            '위치',
            'Slide From ' + (dir === 'Up' ? 'Top' : dir === 'Down' ? 'Bottom' : dir),
            label + '에서 들어오기',
            ['distance'],
            (p, t) => move(x * t.distance * (1 - p), y * t.distance * (1 - p))
        ),
        primitive(
            '위치',
            'Slide To ' + (dir === 'Up' ? 'Top' : dir === 'Down' ? 'Bottom' : dir),
            label + '으로 나가기',
            ['distance'],
            (p, t) => move(x * t.distance * p, y * t.distance * p)
        )
    ]),
    primitive('위치', 'Arc', '곡선을 따라 이동', ['distance'], (p, t) =>
        move((2 * p - 1) * t.distance, -wave(p) * t.distance)
    ),
    primitive('위치', 'Orbit', '중심 둘레 한 바퀴', ['distance'], (p, t) =>
        move(Math.cos(p * Math.PI * 2) * t.distance, Math.sin(p * Math.PI * 2) * t.distance)
    ),
    primitive('크기', 'Scale In', '지정한 배율에서 원래 크기로', resize, (p, t) =>
        scale(1 + (t.scale / 100 - 1) * (1 - p))
    ),
    primitive('크기', 'Scale Out', '원래 크기에서 지정한 배율로', resize, (p, t) =>
        scale(1 + (t.scale / 100 - 1) * p)
    ),
    primitive('크기', 'Grow', '기준점에서 확대', origin, (p) => scale(p)),
    primitive('크기', 'Shrink', '기준점으로 축소', origin, (p) => scale(1 - p)),
    primitive('크기', 'Expand X', '가로로 펼치기', origin, (p) => transform('scaleX(' + p + ')')),
    primitive('크기', 'Expand Y', '세로로 펼치기', origin, (p) => transform('scaleY(' + p + ')')),
    primitive('크기', 'Collapse X', '가로로 접기', origin, (p) =>
        transform('scaleX(' + (1 - p) + ')')
    ),
    primitive('크기', 'Collapse Y', '세로로 접기', origin, (p) =>
        transform('scaleY(' + (1 - p) + ')')
    ),
    primitive('회전', 'Rotate', '지정한 각도까지 회전', rotation, (p, t) =>
        transform('rotate(' + p * t.rotation + 'deg)')
    ),
    primitive('회전', 'Unwind', '기울어진 상태에서 정렬', rotation, (p, t) =>
        transform('rotate(' + (1 - p) * t.rotation + 'deg)')
    ),
    primitive('회전', 'Spin', '한 바퀴 회전', origin, (p) =>
        transform('rotate(' + 360 * p + 'deg)')
    ),
    ...(['X', 'Y'] as const).flatMap((axis) => [
        primitive('회전', 'Flip ' + axis, axis + '축으로 뒤집기', origin, (p) =>
            transform('perspective(460px) rotate' + axis + '(' + 180 * p + 'deg)')
        ),
        primitive('형태', 'Skew ' + axis, axis + '축으로 기울이기', ['skew', ...origin], (p, t) =>
            transform('skew' + axis + '(' + p * t.skew + 'deg)')
        )
    ]),
    primitive(
        '형태',
        'Round',
        '모서리 둥글게',
        ['radius'],
        (p, t) => 'border-radius:' + t.radius * p + 'px'
    ),
    primitive(
        '형태',
        'Square',
        '모서리 펴기',
        ['radius'],
        (p, t) => 'border-radius:' + t.radius * (1 - p) + 'px'
    ),
    primitive('형태', 'Stretch', '가로로 늘었다 복원', ['distance'], (p, t) =>
        transform('scaleX(' + (1 + (wave(p) * t.distance) / 40) + ')')
    ),
    primitive('형태', 'Squash', '눌린 만큼 옆으로 팽창', ['distance'], (p, t) => {
        const x = 1 + (wave(p) * t.distance) / 50;
        return transform('scale(' + x + ',' + 1 / x + ')');
    }),
    primitive(
        '마스크',
        'Reveal',
        '중심에서 원형으로 공개',
        origin,
        (p, t) =>
            'clip-path:circle(' +
            Math.max(0, p * 142) +
            '% at ' +
            t.originX +
            '% ' +
            t.originY +
            '%)'
    ),
    primitive(
        '마스크',
        'Conceal',
        '중심으로 원형 축소',
        origin,
        (p, t) =>
            'clip-path:circle(' +
            Math.max(0, (1 - p) * 142) +
            '% at ' +
            t.originX +
            '% ' +
            t.originY +
            '%)'
    ),
    ...directions.map(([dir, label], i) =>
        primitive('마스크', 'Wipe ' + dir, label + ' 방향으로 공개', [], (p) => {
            const inset = ['0', '0', '0', '0'];
            inset[[3, 1, 0, 2][i]] = 100 * (1 - p) + '%';
            return 'clip-path:inset(' + inset.join(' ') + ')';
        })
    ),
    primitive(
        '필터와 색',
        'Blur In',
        '선명한 면을 흐리게',
        ['blur'],
        (p, t) => 'filter:blur(' + Math.max(0, t.blur * p) + 'px)'
    ),
    primitive(
        '필터와 색',
        'Blur Out',
        '흐림을 제거해 선명하게',
        ['blur'],
        (p, t) => 'filter:blur(' + Math.max(0, t.blur * (1 - p)) + 'px)'
    ),
    primitive(
        '필터와 색',
        'Brightness',
        '밝기 이동',
        ['brightness'],
        (p, t) => 'filter:brightness(' + (100 + (t.brightness - 100) * p) + '%)'
    ),
    primitive(
        '필터와 색',
        'Hue Shift',
        '색상환을 따라 이동',
        ['hue'],
        (p, t) => 'filter:hue-rotate(' + t.hue * p + 'deg)'
    ),
    primitive(
        '필터와 색',
        'Desaturate',
        '채도 낮추기',
        [],
        (p) => 'filter:grayscale(' + Math.max(0, p) + ')'
    ),
    primitive(
        '필터와 색',
        'Highlight',
        '일시적인 밝기 강조',
        ['brightness'],
        (p, t) => 'filter:brightness(' + (100 + (t.brightness - 100) * wave(p)) + '%)'
    ),
    primitive('깊이', 'Lift', '그림자 높이 증가', ['depth'], (p, t) => shadow(t.depth * p)),
    primitive('깊이', 'Drop', '그림자 높이 감소', ['depth'], (p, t) => shadow(t.depth * (1 - p))),
    primitive(
        '깊이',
        'Focus Ring',
        '외곽선 확장',
        ['depth'],
        (p, t) => 'box-shadow:0 0 0 ' + Math.max(0, t.depth * p) + 'px var(--wash)'
    ),
    primitive('피드백', 'Pulse', '한 번 커졌다 복원', ['distance'], (p, t) =>
        scale(1 + (wave(p) * t.distance) / 80)
    ),
    primitive('피드백', 'Press', '눌렀다가 복원', resize, (p, t) =>
        scale(1 + wave(p) * (t.scale / 100 - 1))
    ),
    primitive('피드백', 'Shake', '좌우 진동', ['cycles', 'distance'], (p, t) =>
        move(t.distance * Math.sin(2 * Math.PI * t.cycles * p) * wave(p), 0)
    ),
    primitive('피드백', 'Bounce', '높이가 줄어드는 반동', ['cycles', 'distance'], (p, t) =>
        move(0, -t.distance * Math.abs(Math.sin(Math.PI * t.cycles * p)) * (1 - p))
    ),
    primitive('피드백', 'Wobble', '점점 작아지는 회전', ['cycles', 'skew', ...origin], (p, t) =>
        transform('rotate(' + t.skew * (1 - p) * Math.sin(2 * Math.PI * t.cycles * p) + 'deg)')
    ),
    primitive(
        '피드백',
        'Ripple',
        '테두리 파동',
        ['distance'],
        (p, t) => scale(1 + (t.distance * p) / 30) + ';opacity:' + (1 - p),
        'ring'
    ),
    primitive('경로', 'Draw', '선 그리기', [], (p) => 'stroke-dashoffset:' + 100 * (1 - p), 'line'),
    primitive('경로', 'Erase', '선 지우기', [], (p) => 'stroke-dashoffset:' + 100 * p, 'line'),
    primitive(
        '경로',
        'Trace',
        '경로 위 구간 이동',
        [],
        (p) => 'stroke-dasharray:22 100;stroke-dashoffset:' + -78 * p,
        'line'
    ),
    primitive(
        '수치',
        'Count Up',
        '0부터 증가',
        ['amount'],
        (p, t) => String(Math.round(p * t.amount)),
        'number'
    ),
    primitive(
        '수치',
        'Count Down',
        '0까지 감소',
        ['amount'],
        (p, t) => String(Math.round((1 - p) * t.amount)),
        'number'
    ),
    primitive(
        '시차',
        'Stagger Fade',
        '순차적으로 나타나기',
        ['stagger', 'opacity'],
        fade,
        'series'
    ),
    primitive(
        '시차',
        'Stagger Rise',
        '시차를 두고 위로 이동',
        ['stagger', 'distance'],
        (p, t) => move(0, (1 - p) * t.distance),
        'series'
    ),
    primitive(
        '시차',
        'Wave',
        '순차적인 높이 변화',
        ['stagger', 'distance'],
        (p, t) => move(0, -wave(p) * t.distance),
        'series'
    )
];

type Preset = [string, Partial<Candidate>];
function foundation(
    group: string,
    name: string,
    label: string,
    example: string,
    presets: Preset[]
) {
    const demo = primitives.find((item) => item.name === example);
    if (!demo) throw Error(example);
    return { id: name.toLowerCase().replaceAll(' ', '-'), name, label, group, demo, presets };
}
function steps(field: Field, values: number[], unit = ''): Preset[] {
    return values.map((n) => [n + unit, { [field]: n }]);
}
export const easingNames: Record<keyof typeof curves, string> = {
    가속: 'Ease In',
    감속: 'Ease Out',
    '가속 후 감속': 'Ease In Out',
    선형: 'Linear',
    표준: 'Standard',
    '부드러운 감속': 'Soft Out',
    '강한 감속': 'Strong Out',
    '예비 동작': 'Anticipate',
    반동: 'Overshoot'
};
export const foundations = [
    foundation(
        '시간',
        'Duration',
        '지속 시간',
        'Slide From Left',
        steps('duration', [80, 120, 180, 220, 320, 480, 720], 'ms')
    ),
    foundation(
        '시간',
        'Delay',
        '시작 지연',
        'Fade In',
        steps('delay', [0, 50, 100, 200, 400], 'ms')
    ),
    foundation(
        '시간',
        'Stagger',
        '항목 간 시차',
        'Stagger Rise',
        steps('stagger', [0, 20, 35, 60, 100, 160], 'ms')
    ),
    foundation(
        '가속도와 물리',
        'Easing',
        '진행률 곡선',
        'Slide From Left',
        (Object.keys(curves) as (keyof typeof curves)[]).map((e) => [easingNames[e], { easing: e }])
    ),
    foundation(
        '가속도와 물리',
        'Cubic Bezier',
        '베지어 제어점',
        'Slide From Left',
        (['감속', '가속', '가속 후 감속', '반동'] as const).map((e) => {
            const [x1, y1, x2, y2] = curves[e];
            return [easingNames[e], { easing: '직접 설정', x1, y1, x2, y2 }];
        })
    ),
    foundation('가속도와 물리', 'Spring', '강성 · 감쇠 · 질량 · 초기 속도', 'Slide From Left', [
        ['Gentle', { easing: '스프링', stiffness: 130, damping: 22, mass: 1, velocity: 0 }],
        ['Responsive', { easing: '스프링', stiffness: 380, damping: 32, mass: 1, velocity: 0 }],
        ['Bouncy', { easing: '스프링', stiffness: 260, damping: 12, mass: 1, velocity: 0 }],
        ['Heavy', { easing: '스프링', stiffness: 180, damping: 28, mass: 1.8, velocity: 1 }]
    ]),
    foundation(
        '공간',
        'Distance',
        '이동 거리',
        'Move',
        steps('distance', [4, 8, 12, 16, 24, 40, 64], 'px')
    ),
    foundation(
        '공간',
        'Direction',
        '이동 방향',
        'Move',
        steps('angle', [0, 45, 90, 135, 180, 225, 270, 315], '°')
    ),
    foundation('공간', 'Origin', '변형 기준점', 'Rotate', [
        ['좌상', { originX: 0, originY: 0 }],
        ['중앙', { originX: 50, originY: 50 }],
        ['우하', { originX: 100, originY: 100 }],
        ['하단', { originX: 50, originY: 100 }]
    ]),
    foundation(
        '공간',
        'Scale',
        '배율',
        'Scale In',
        steps('scale', [50, 80, 94, 97, 104, 120, 150], '%')
    ),
    foundation(
        '공간',
        'Rotation',
        '회전량',
        'Rotate',
        steps('rotation', [-180, -90, 45, 90, 180, 360], '°')
    ),
    foundation('공간', 'Skew', '기울기', 'Skew X', steps('skew', [-30, -15, 10, 20, 30], '°')),
    foundation(
        '시각',
        'Opacity',
        '불투명도',
        'Fade In',
        steps('opacity', [0, 20, 40, 60, 80], '%')
    ),
    foundation('시각', 'Blur', '흐림 반경', 'Blur Out', steps('blur', [2, 4, 8, 12, 20], 'px')),
    foundation(
        '시각',
        'Radius',
        '모서리 반경',
        'Round',
        steps('radius', [4, 8, 12, 20, 32, 40], 'px')
    ),
    foundation(
        '시각',
        'Elevation',
        '그림자 높이',
        'Lift',
        steps('depth', [2, 4, 8, 12, 16, 24], 'px')
    ),
    foundation(
        '시각',
        'Hue',
        '색상 회전',
        'Hue Shift',
        steps('hue', [-120, -60, 45, 90, 180], '°')
    ),
    foundation(
        '시각',
        'Brightness',
        '밝기',
        'Brightness',
        steps('brightness', [40, 80, 120, 160, 200], '%')
    ),
    foundation(
        '반복과 수치',
        'Cycles',
        '진동 횟수',
        'Shake',
        steps('cycles', [1, 2, 3, 4, 5], '회')
    ),
    foundation(
        '반복과 수치',
        'Amount',
        '수치 변화량',
        'Count Up',
        steps('amount', [10, 100, 500, 1000, 5000])
    )
];
export type Foundation = (typeof foundations)[number];
