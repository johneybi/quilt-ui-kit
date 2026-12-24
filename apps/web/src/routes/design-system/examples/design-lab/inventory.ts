import { resolve } from '$app/paths';
import { previews } from './previews';
import { analysisFor } from './atomic';
import markdownSource from '../../../../../../../docs/quilt_ui_inventory.md?raw';
import Chart from '@lucide/svelte/icons/chart-no-axes-combined';
import Layers from '@lucide/svelte/icons/layers';
import MousePointer from '@lucide/svelte/icons/mouse-pointer-2';
import Heart from '@lucide/svelte/icons/heart';
import Columns from '@lucide/svelte/icons/columns-3';
import TextCursor from '@lucide/svelte/icons/text-cursor-input';
import Search from '@lucide/svelte/icons/search';
import Chevrons from '@lucide/svelte/icons/chevrons-up-down';
import List from '@lucide/svelte/icons/list';
import Ellipsis from '@lucide/svelte/icons/ellipsis';

export const featured = {
    '지표 카드': { icon: Chart, variants: ['추이선', '막대', '숫자 중심'] },
    '표면과 투명도': { icon: Layers, variants: ['불투명', '반투명', '오버레이'] },
    '기본 버튼': { icon: MousePointer, variants: ['채움', '외곽선', '고스트'] },
    '입체 공감 버튼': { icon: Heart, variants: ['키캡', '원형', '텍스트'] },
    '필 탭': { icon: Columns, variants: ['기본 탭', '슬라이딩', '밑줄'] },
    '한 줄 입력': { icon: TextCursor, variants: ['외곽선', '채움', '밑줄'] },
    '검색 필드': { icon: Search, variants: ['아이콘', '검색 버튼', '둥근 필드'] },
    '접고 펴는 행': { icon: Chevrons, variants: ['구분선', '카드', '배경 강조'] },
    '촘촘한 텍스트 목록': { icon: List, variants: ['기본', '촘촘하게', '여유롭게'] },
    '페이지 번호': { icon: Ellipsis, variants: ['페이지 목록', '이전과 다음', '숫자 이동'] }
};

export const experiments = { ...featured, ...previews };
export type Experiment = keyof typeof experiments;
export const names = Object.keys(experiments) as Experiment[];

export const sources: Record<string, string> = {
    Q: '기존 QUILT',
    W: 'QUILT 웹',
    L: 'Overview Lab',
    M: '관리자',
    T: 'Tostra',
    N: 'Nurtra',
    I: 'Invelo',
    A: 'Accord',
    D: 'TDS · 토스 기술 글'
};

export const overview = resolve('/design-system/examples/overview');
export const overviewLab = resolve('/design-system/examples/overview-lab') + '?variant=quilt&view=';

// 인벤토리의 표만 읽고 목차와 비교 질문은 제외한다.
function readInventory(markdown: string) {
    const result: { name: string; group: string; description: string; refs: string[] }[] = [];
    let group = '';
    let inTable = false;
    for (const line of markdown.split(/\r?\n/)) {
        if (line.startsWith('## ')) group = line.slice(3).trim();
        if (!line.startsWith('|')) {
            inTable = false;
            continue;
        }
        const [name, description, source = ''] = line
            .slice(1, -1)
            .split('|')
            .map((cell) => cell.trim());
        if (name === 'UI' || name === '주제') {
            inTable = true;
            continue;
        }
        if (!inTable || name.startsWith('---')) continue;
        const refs = source.match(/\b[A-Z]\.[\w.-]+/g) ?? [];
        result.push({ group, name, description, refs });
    }
    return result;
}

const items = readInventory(markdownSource).map((item) => ({ ...item, ...analysisFor(item.name) }));
export const inventory = items.map((item) => ({
    ...item,
    parents: items.filter((parent) => parent.parts.includes(item.name)).map((parent) => parent.name)
}));
export type InventoryItem = (typeof inventory)[number];
export const groups = [...new Set(inventory.map((item) => item.group))];

const nestedDocs: Record<string, string> = {
    v3: 'Agreement/v3',
    v4: 'Agreement/v4',
    asset: 'Asset/asset',
    'check-first': 'BottomCTA/check-first',
    frame: 'Asset/frame',
    Double: 'BottomCTA/Double',
    'fixed-bottom-cta': 'BottomCTA/fixed-bottom-cta',
    Single: 'BottomCTA/Single',
    'bar-chart': 'Chart/bar-chart',
    'alert-dialog': 'Dialog/alert-dialog',
    'confirm-dialog': 'Dialog/confirm-dialog',
    dialog: 'Dialog/dialog',
    'alphabet-keypad': 'Keypad/alphabet-keypad',
    'full-secure-keypad': 'Keypad/full-secure-keypad',
    'number-keypad': 'Keypad/number-keypad',
    'list-row-overview': 'ListRow/list-row-overview',
    'list-row-legacy': 'ListRow/ListRowLegacy/list-row-legacy',
    'split-text-field': 'TextField/split-text-field',
    'text-area': 'TextField/text-area',
    'text-field': 'TextField/text-field',
    'asset-intro': 'Asset/check-first'
};

const demos: Record<string, string> = { T: 'tostra', I: 'invelo', N: 'nurtra', A: 'accord' };
const start: Record<string, string> = { T: 'overview', I: 'overview', N: 'home', A: 'customers' };

const originalPages: Record<string, string> = {
    'skeleton-loader': 'design-system#empty',
    detail: 'free/1',
    free: 'free',
    button: 'design-system#components',
    'pill-tabs': 'design-system#tabs',
    'neo-key-button': 'design-system#reaction',
    avatar: 'design-system#identity',
    badge: 'design-system#identity',
    alert: 'design-system#feedback',
    input: 'design-system#inputs',
    textarea: 'design-system#inputs',
    'empty-state': 'design-system#empty',
    skeleton: 'design-system#empty',
    pagination: 'design-system#pagination',
    'post-list': 'design-system#boards',
    'post-card-list': 'design-system#boards',
    'design-system': 'design-system',
    navigation: 'design-system',
    specimen: 'design-system',
    'example-section': 'design-system'
};
const demoRoutes: Record<string, string> = {
    'A.projects': 'projects/partner-launch',
    'A.tasks-kit': 'tasks',
    'A.activity-kinds': 'activity',
    'N.charts': 'dashboards',
    'N.settings': 'settings/appearance',
    'T.charts': 'analytics',
    'I.charts': 'overview'
};

function referenceUrl(ref: string) {
    const [site, file] = ref.split('.');
    const local = 'http://127.0.0.1:';
    if (site === 'L') return overviewLab + (file === 'lab-explorer' ? 'colors' : 'overview');
    if (site === 'W')
        return file === 'theme-preview'
            ? resolve('/design-system') + '#themes'
            : file === 'app'
              ? resolve('/design-system') + '#foundations'
              : overview;
    if (site === 'M' || import.meta.env.MODE === 'pages') return null;
    if (site === 'Q') {
        const base = local + '5213/';
        if (file.startsWith('comment-')) return base + 'design-system#comments';
        if (file.startsWith('board-')) return base + 'design-system#boards';
        if (file.startsWith('card')) return base + 'design-system#layout';
        return base + (originalPages[file] ?? '');
    }
    if (site === 'D') {
        if (file === 'toss-design-system' || file === 'tds-color-system-update')
            return local + '5214/article/' + file;
        const root = local + '5212/tds-mobile/';
        if (file === 'tds-mobile') return root;
        if (file === 'colors' || file === 'typography') return root + 'foundation/' + file + '/';
        return root + 'components/' + (nestedDocs[file] ?? file) + '/';
    }
    if (!demos[site]) return null;
    const route =
        file === 'index' || file === 'kit' ? start[site] : (demoRoutes[site + '.' + file] ?? file);
    return local + '5211/' + demos[site] + '/' + (site === 'A' ? '#/' : '') + route;
}

export function groupReferences(refs: string[]) {
    const links = new Map<string, { title: string; link: string | null; files: string[] }>();
    for (const ref of refs) {
        const link = referenceUrl(ref);
        const key = link ?? ref;
        const entry = links.get(key) ?? { title: sources[ref[0]], link, files: [] };
        entry.files.push(ref.slice(2));
        links.set(key, entry);
    }
    return [...links.values()];
}
