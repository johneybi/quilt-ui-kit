export const periods = {
    week: '최근 7일',
    previous: '직전 7일',
    today: '오늘',
    october: '10월'
};

export type Period = keyof typeof periods;

export const views = {
    overview: '개요',
    orders: '주문',
    customers: '고객',
    settlement: '정산'
};

const transactions = [
    {
        id: 'Q-1204-32',
        name: '김지은',
        item: '플라워 패치워크 퀼트 (L)',
        amount: 198000,
        time: '10분 전'
    },
    {
        id: 'Q-1204-31',
        name: '박성준',
        item: '클래식 스타 퀼트 (Q)',
        amount: -132000,
        time: '32분 전'
    },
    {
        id: 'Q-1204-30',
        name: '이하나',
        item: 'Modern Log Cabin 퀼트 (L)',
        amount: 248000,
        time: '1시간 전'
    },
    {
        id: 'Q-1204-29',
        name: '정민수',
        item: '데이지 패치 퀼트 (M)',
        amount: 164000,
        time: '2시간 전'
    },
    {
        id: 'Q-1204-28',
        name: '최유진',
        item: '빈티지 스타 퀼트 (M)',
        amount: -178000,
        time: '3시간 전'
    },
    {
        id: 'Q-1202-18',
        name: '한소영',
        item: '스트라이프 쿠션 커버',
        amount: 46000,
        time: '12월 2일'
    },
    { id: 'Q-1127-16', name: '강지호', item: '리넨 퀼트 (S)', amount: 86000, time: '11월 27일' },
    {
        id: 'Q-1126-25',
        name: '김민지',
        item: 'Forest 코튼 블랭킷',
        amount: 127000,
        time: '11월 26일'
    },
    { id: 'Q-1125-10', name: '김예진', item: '스타 퀼트 (M)', amount: -134000, time: '11월 25일' }
];

export type Transaction = (typeof transactions)[number];

const week = [1420, 1220, 1530, 2010, 1860, 2300, 2500];
const previous = [1100, 1040, 1300, 1650, 1490, 1900, 2382];

const reports = {
    week: {
        range: '2026년 11월 28일(토) – 12월 4일(금)',
        comparison: '직전 7일',
        labels: ['11.28', '11.29', '11.30', '12.01', '12.02', '12.03', '12.04'],
        sales: week,
        prior: previous,
        orders: 326,
        customers: 284,
        refunds: 4,
        changes: ['+8.7%', '+6.4%', '−2건'],
        activity: transactions.slice(0, 6)
    },
    previous: {
        range: '2026년 11월 21일(토) – 11월 27일(금)',
        comparison: '이전 7일',
        labels: ['11.21', '11.22', '11.23', '11.24', '11.25', '11.26', '11.27'],
        sales: previous,
        prior: [1060, 920, 1280, 1560, 1420, 1820, 2080],
        orders: 300,
        customers: 267,
        refunds: 6,
        changes: ['+3.1%', '+4.3%', '+1건'],
        activity: transactions.slice(6)
    },
    today: {
        range: '2026년 12월 4일(금)',
        comparison: '어제',
        labels: ['00시', '04시', '08시', '12시', '16시', '20시'],
        sales: [90, 60, 450, 690, 540, 670],
        prior: [120, 80, 380, 520, 610, 590],
        orders: 58,
        customers: 51,
        refunds: 2,
        changes: ['+7.4%', '+6.3%', '+1건'],
        activity: transactions.slice(0, 5)
    },
    october: null
};

export function won(value: number) {
    return value.toLocaleString('ko-KR') + '원';
}

export function getReport(period: Period) {
    const report = reports[period];
    if (!report) return null;
    const total = report.sales.reduce((sum, n) => sum + n, 0) * 1000;
    const priorTotal = report.prior.reduce((sum, n) => sum + n, 0) * 1000;
    const growth = (total / priorTotal - 1) * 100;
    return {
        ...report,
        total,
        priorTotal,
        metrics: [
            {
                label: '매출',
                value: won(total),
                change: (growth > 0 ? '+' : '') + growth.toFixed(1) + '%'
            },
            { label: '주문', value: report.orders + '건', change: report.changes[0] },
            { label: '구매 고객', value: report.customers + '명', change: report.changes[1] },
            { label: '환불', value: report.refunds + '건', change: report.changes[2] }
        ],
        points: report.labels.map((label, i) => ({
            label,
            current: report.sales[i] * 1000,
            previous: report.prior[i] * 1000
        }))
    };
}
