export const scenes = ['목록 진입', '토스트', '버튼 누름', '선택 이동'] as const;
export type Scene = (typeof scenes)[number];
export const curves = {
    감속: [0.2, 0.8, 0.2, 1],
    가속: [0.4, 0, 1, 1],
    '가속 후 감속': [0.45, 0, 0.2, 1],
    선형: [0, 0, 1, 1],
    표준: [0.2, 0, 0, 1],
    '부드러운 감속': [0.22, 0.61, 0.36, 1],
    '강한 감속': [0.16, 1, 0.3, 1],
    '예비 동작': [0.55, -0.35, 0.68, 0.45],
    반동: [0.34, 1.56, 0.64, 1]
} as const;
export type Easing = keyof typeof curves | '스프링' | '즉시' | '직접 설정';
export type Candidate = { easing: Easing } & Record<Field, number>;
export const limits = {
    duration: ['지속 시간', 50, 1500, 10, 'ms'],
    delay: ['시작 지연', 0, 500, 10, 'ms'],
    distance: ['이동 거리', 0, 64, 1, 'px'],
    scale: ['시작 배율', 10, 180, 1, '%'],
    opacity: ['시작 불투명도', 0, 100, 1, '%'],
    stagger: ['항목 간 시차', 0, 200, 5, 'ms'],
    stiffness: ['강성', 50, 600, 10, ''],
    damping: ['감쇠', 5, 50, 1, ''],
    mass: ['질량', 0.5, 2, 0.1, ''],
    velocity: ['초기 속도', -5, 10, 0.5, '/s'],
    x1: ['제어점 X₁', 0, 1, 0.01, ''],
    y1: ['제어점 Y₁', -1, 2, 0.01, ''],
    x2: ['제어점 X₂', 0, 1, 0.01, ''],
    y2: ['제어점 Y₂', -1, 2, 0.01, ''],
    originX: ['기준점 X', 0, 100, 5, '%'],
    originY: ['기준점 Y', 0, 100, 5, '%'],
    angle: ['이동 방향', 0, 360, 5, '°'],
    rotation: ['회전 각도', -360, 360, 5, '°'],
    skew: ['기울기', -45, 45, 1, '°'],
    blur: ['흐림', 0, 24, 1, 'px'],
    radius: ['모서리', 0, 40, 1, 'px'],
    depth: ['그림자 높이', 0, 24, 1, 'px'],
    hue: ['색상 각도', -180, 180, 5, '°'],
    brightness: ['밝기', 20, 200, 5, '%'],
    cycles: ['진동 횟수', 1, 5, 1, '회'],
    amount: ['변화량', 10, 10000, 10, '']
} as const;
export type Field = keyof typeof limits;

export function initialTokens(): Candidate[] {
    const base: Candidate = {
        easing: '감속',
        duration: 220,
        delay: 0,
        distance: 12,
        scale: 97,
        opacity: 0,
        stagger: 35,
        stiffness: 320,
        damping: 28,
        mass: 1,
        velocity: 0,
        x1: 0.2,
        y1: 0.8,
        x2: 0.2,
        y2: 1,
        originX: 50,
        originY: 50,
        angle: 0,
        rotation: 90,
        skew: 18,
        blur: 10,
        radius: 32,
        depth: 12,
        hue: 100,
        brightness: 150,
        cycles: 3,
        amount: 1200
    };
    return [base, { ...base, duration: 360 }];
}

// 240Hz로 적분하고 60Hz로 표본을 취한다.
function spring({ stiffness, damping, mass, velocity }: Candidate) {
    const samples = [0];
    let x = 0;

    for (let frame = 1; frame <= 600; frame++) {
        for (let step = 0; step < 4; step++) {
            velocity += (stiffness * (1 - x) - damping * velocity) / (240 * mass);
            x += velocity / 240;
        }
        samples.push(x);
        if (Math.abs(1 - x) < 0.001 && Math.abs(velocity) < 0.01) break;
    }
    samples[samples.length - 1] = 1;
    return { samples, duration: Math.round(((samples.length - 1) * 1000) / 60) };
}

export function trajectory(tokens: Candidate) {
    const easing = tokens.easing;
    if (easing === '즉시') return { duration: 0, samples: [1, 1] };
    if (easing === '스프링') return spring(tokens);
    const [x1, y1, x2, y2] =
        easing === '직접 설정' ? [tokens.x1, tokens.y1, tokens.x2, tokens.y2] : curves[easing];
    const bezier = (t: number, p: number, q: number) =>
        3 * t * (1 - t) ** 2 * p + 3 * t * t * (1 - t) * q + t ** 3;
    // 그래프와 미리보기에 동일한 시간 간격의 진행률을 사용한다.
    const samples = Array.from({ length: 61 }, (_, i) => {
        if (!i || i === 60) return i / 60;
        let low = 0,
            high = 1;
        for (let n = 0; n < 16; n++) {
            const t = (low + high) / 2;
            if (bezier(t, x1, x2) < i / 60) low = t;
            else high = t;
        }
        return bezier((low + high) / 2, y1, y2);
    });
    return { duration: tokens.duration, samples };
}

export function timingFields(easing: Easing): Field[] {
    if (easing === '즉시') return [];
    if (easing === '스프링') return ['stiffness', 'damping', 'mass', 'velocity', 'delay'];
    if (easing === '직접 설정') return ['duration', 'delay', 'x1', 'y1', 'x2', 'y2'];
    return ['duration', 'delay'];
}
export function controls(scene: Scene, easing: Easing): Field[] {
    if (easing === '즉시') return [];
    const fields = timingFields(easing);
    if (scene === '버튼 누름') fields.push('scale');
    if (scene === '목록 진입' || scene === '토스트') fields.push('distance', 'scale', 'opacity');
    if (scene === '목록 진입') fields.push('stagger');
    return fields;
}
