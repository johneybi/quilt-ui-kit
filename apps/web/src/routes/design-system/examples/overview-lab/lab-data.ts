export const periods = {
    today: '오늘',
    week: '최근 7일',
    previous: '직전 7일',
    october: '10월'
} as const;

export type Period = keyof typeof periods;

export const navViews = [
    { key: 'overview', label: '개요', count: 0 },
    { key: 'orders', label: '주문', count: 5 },
    { key: 'customers', label: '고객', count: 0 },
    { key: 'settlement', label: '정산', count: 1 }
] as const;

export type NavViewKey = (typeof navViews)[number]['key'];

export interface ActivityItem {
    id: string;
    name: string;
    item: string;
    amount: number;
    time: string;
    method: string;
    status: string;
}

export interface TodoItem {
    id: string;
    title: string;
    meta: string;
    badge: string;
    tone: 'accent' | 'warn' | 'good';
}

export interface ProductRank {
    id: string;
    name: string;
    category: string;
    amount: number;
    orders: number;
}

export interface ScheduleItem {
    id: string;
    dayValue: string;
    dayUnit: string;
    urgency: 'normal' | 'soon' | 'late';
    title: string;
    meta: string;
    amount: number;
}

export interface HealthPart {
    label: string;
    value: string;
    tone: 'good' | 'accent' | 'warn';
}

export interface KpiTileData {
    id: 'revenue' | 'payout' | 'orders' | 'customers' | 'refunds';
    label: string;
    value: number;
    unit: string;
    change: string;
    positive: boolean;
    subtext: string;
    spark: number[];
    hero?: boolean;
}

const transactions: ActivityItem[] = [
    {
        id: 'Q-1204-32',
        name: '김지은',
        item: '플라워 패치워크 퀼트 (L)',
        amount: 198000,
        time: '10분 전',
        method: '토스페이',
        status: '결제 완료 · 출고 준비'
    },
    {
        id: 'Q-1204-31',
        name: '박성준',
        item: '클래식 스타 퀼트 (Q)',
        amount: -132000,
        time: '32분 전',
        method: '신용카드',
        status: '환불 완료 · 단순 변심'
    },
    {
        id: 'Q-1204-30',
        name: '이하나',
        item: 'Modern Log Cabin 퀼트 (L)',
        amount: 248000,
        time: '1시간 전',
        method: '카카오페이',
        status: '결제 완료 · 배송 중'
    },
    {
        id: 'Q-1204-29',
        name: '정민수',
        item: '데이지 패치 퀼트 (M)',
        amount: 164000,
        time: '2시간 전',
        method: '토스페이',
        status: '결제 완료 · 배송 중'
    },
    {
        id: 'Q-1204-28',
        name: '최유진',
        item: '빈티지 스타 퀼트 (M)',
        amount: -178000,
        time: '3시간 전',
        method: '계좌이체',
        status: '환불 처리 중 · 사이즈 교환'
    },
    {
        id: 'Q-1202-18',
        name: '한소영',
        item: '스트라이프 쿠션 커버 세트',
        amount: 46000,
        time: '12월 2일',
        method: '신용카드',
        status: '배송 완료'
    },
    {
        id: 'Q-1127-16',
        name: '강지호',
        item: '리넨 여름 퀼트 (S)',
        amount: 86000,
        time: '11월 27일',
        method: '토스페이',
        status: '배송 완료'
    },
    {
        id: 'Q-1126-25',
        name: '김민지',
        item: 'Forest 코튼 블랭킷',
        amount: 127000,
        time: '11월 26일',
        method: '네이버페이',
        status: '배송 완료'
    },
    {
        id: 'Q-1125-10',
        name: '김예진',
        item: '스타 퀼트 (M)',
        amount: -134000,
        time: '11월 25일',
        method: '신용카드',
        status: '환불 완료'
    }
];

interface RawPeriodReport {
    range: string;
    comparison: string;
    summaryLine: string;
    labels: string[];
    sales: number[];
    prior: number[];
    payoutReady: number;
    payoutChange: string;
    orders: number;
    ordersChange: string;
    ordersSpark: number[];
    customers: number;
    customersChange: string;
    customersSpark: number[];
    refunds: number;
    refundsChange: string;
    refundsPositive: boolean;
    refundsSpark: number[];
    // 매출 외 지표의 비교 기간별 예시 데이터
    comparisonSeries?: { orders: number[]; customers: number[]; refunds: number[] };
    healthScore: number;
    healthParts: HealthPart[];
    todos: TodoItem[];
    topProducts: ProductRank[];
    schedule: ScheduleItem[];
    activity: ActivityItem[];
}

const rawReports: Record<Exclude<Period, 'october'>, RawPeriodReport> & { october: null } = {
    week: {
        range: '2026년 11월 28일(토) – 12월 4일(금)',
        comparison: '직전 7일',
        summaryLine: '정산금 1,182만 원은 내일과 7일에 나눠 입금돼요.',
        labels: ['11.28', '11.29', '11.30', '12.01', '12.02', '12.03', '12.04'],
        sales: [1420, 1220, 1530, 2010, 1860, 2300, 2500],
        prior: [1100, 1040, 1300, 1650, 1490, 1900, 2382],
        payoutReady: 11820000,
        payoutChange: '+14.2%',
        orders: 326,
        ordersChange: '+8.7%',
        ordersSpark: [38, 34, 42, 51, 47, 56, 58],
        customers: 284,
        customersChange: '+6.4%',
        customersSpark: [32, 30, 38, 44, 41, 48, 51],
        refunds: 4,
        refundsChange: '−2건',
        refundsPositive: true,
        refundsSpark: [1, 0, 0, 1, 0, 0, 2],
        healthScore: 92,
        healthParts: [
            { label: '정시 발송률', value: '97.4%', tone: 'good' },
            { label: '평균 배송 기간', value: '1.3일', tone: 'accent' },
            { label: '환불 비율', value: '1.2%', tone: 'good' }
        ],
        todos: [
            {
                id: 'todo-1',
                title: '오늘 출고 대기 주문 5건 송장 입력',
                meta: '오후 4시 택배 마감 · 842,000원',
                badge: '마감 임박',
                tone: 'warn'
            },
            {
                id: 'todo-2',
                title: '최유진님 사이즈 교환 요청 승인',
                meta: '빈티지 스타 퀼트 (M → L)',
                badge: '검토 필요',
                tone: 'accent'
            },
            {
                id: 'todo-3',
                title: '12월 1주차 정산 계좌 입금 예정 확인',
                meta: '내일 오전 10시 자동 입금',
                badge: '자동 처리',
                tone: 'good'
            }
        ],
        topProducts: [
            {
                id: 'p1',
                name: '플라워 패치워크 퀼트 (L)',
                category: '베딩 · 시그니처',
                amount: 3960000,
                orders: 20
            },
            {
                id: 'p2',
                name: 'Modern Log Cabin 퀼트 (L)',
                category: '베딩 · 모던',
                amount: 3224000,
                orders: 13
            },
            {
                id: 'p3',
                name: '데이지 패치 퀼트 (M)',
                category: '베딩 · 시즌',
                amount: 2460000,
                orders: 15
            },
            {
                id: 'p4',
                name: 'Forest 코튼 블랭킷',
                category: '리빙 · 블랭킷',
                amount: 1651000,
                orders: 13
            }
        ],
        schedule: [
            {
                id: 's1',
                dayValue: '오늘',
                dayUnit: '16시',
                urgency: 'soon',
                title: '당일 발송 마감 · 5건',
                meta: 'CJ대한통운 집화 예정',
                amount: 842000
            },
            {
                id: 's2',
                dayValue: 'D-1',
                dayUnit: '내일',
                urgency: 'normal',
                title: '토스페이먼츠 주간 정산',
                meta: '우리은행 ****-8821 입금',
                amount: 6420000
            },
            {
                id: 's3',
                dayValue: 'D-3',
                dayUnit: '12.07',
                urgency: 'normal',
                title: '카드사 통합 정산 입금',
                meta: '11월 말 매출분 포함',
                amount: 5400000
            },
            {
                id: 's4',
                dayValue: '+1',
                dayUnit: '지연',
                urgency: 'late',
                title: '재고 보충 확인 · 스타 퀼트 (Q)',
                meta: '안전 재고 3개 미만',
                amount: 132000
            }
        ],
        activity: transactions.slice(0, 6)
    },
    previous: {
        range: '2026년 11월 21일(토) – 11월 27일(금)',
        comparison: '이전 7일',
        summaryLine: '주간 정산 입금과 겨울 시즌 신상품 검수가 모두 완료됐어요.',
        labels: ['11.21', '11.22', '11.23', '11.24', '11.25', '11.26', '11.27'],
        sales: [1100, 1040, 1300, 1650, 1490, 1900, 2382],
        prior: [1060, 920, 1280, 1560, 1420, 1820, 2080],
        payoutReady: 10350000,
        payoutChange: '+9.6%',
        comparisonSeries: {
            orders: [31, 24, 35, 39, 43, 57, 62],
            customers: [28, 22, 32, 34, 36, 51, 53],
            refunds: [0, 1, 1, 0, 2, 1, 0]
        },
        orders: 300,
        ordersChange: '+3.1%',
        ordersSpark: [30, 29, 36, 44, 40, 52, 69],
        customers: 267,
        customersChange: '+4.3%',
        customersSpark: [27, 26, 33, 39, 36, 46, 60],
        refunds: 6,
        refundsChange: '+1건',
        refundsPositive: false,
        refundsSpark: [1, 1, 0, 2, 1, 0, 1],
        healthScore: 87,
        healthParts: [
            { label: '정시 발송률', value: '94.1%', tone: 'good' },
            { label: '평균 배송 기간', value: '1.6일', tone: 'accent' },
            { label: '환불 비율', value: '2.0%', tone: 'warn' }
        ],
        todos: [
            {
                id: 'todo-p1',
                title: '11월 4주차 정산 내역서 다운로드',
                meta: '세무 자료 보관 완료',
                badge: '완료 가능',
                tone: 'good'
            },
            {
                id: 'todo-p2',
                title: '환불 사유 6건 패턴 분류 확인',
                meta: '사이즈 문의 4건 · 색상 2건',
                badge: '개선 포인트',
                tone: 'warn'
            }
        ],
        topProducts: [
            {
                id: 'p1',
                name: '플라워 패치워크 퀼트 (L)',
                category: '베딩 · 시그니처',
                amount: 3366000,
                orders: 17
            },
            {
                id: 'p2',
                name: '데이지 패치 퀼트 (M)',
                category: '베딩 · 시즌',
                amount: 2624000,
                orders: 16
            },
            {
                id: 'p3',
                name: 'Modern Log Cabin 퀼트 (L)',
                category: '베딩 · 모던',
                amount: 2480000,
                orders: 10
            },
            {
                id: 'p4',
                name: '리넨 여름 퀼트 (S)',
                category: '리빙 · 시즌',
                amount: 1290000,
                orders: 15
            }
        ],
        schedule: [
            {
                id: 'sp1',
                dayValue: '완료',
                dayUnit: '11.27',
                urgency: 'normal',
                title: '11월 4주차 정산 입금 완료',
                meta: '우리은행 ****-8821',
                amount: 10350000
            },
            {
                id: 'sp2',
                dayValue: '완료',
                dayUnit: '11.25',
                urgency: 'normal',
                title: '겨울 시즌 상품 검수 완료',
                meta: '신규 4종 입고 반영',
                amount: 2150000
            }
        ],
        activity: transactions.slice(6)
    },
    today: {
        range: '2026년 12월 4일(금) · 오후 3시 50분 기준',
        comparison: '어제 동시간대',
        summaryLine: '점심 이후 주문이 집중되고 있어요. 오후 4시 출고 마감을 확인해 주세요.',
        labels: ['00시', '03시', '06시', '09시', '12시', '15시'],
        sales: [90, 60, 450, 690, 540, 670],
        prior: [120, 80, 380, 520, 610, 590],
        payoutReady: 2500000,
        payoutChange: '+8.7%',
        comparisonSeries: {
            orders: [2, 3, 8, 12, 15, 14],
            customers: [2, 3, 7, 11, 13, 12],
            refunds: [0, 0, 1, 0, 0, 0]
        },
        orders: 58,
        ordersChange: '+7.4%',
        ordersSpark: [3, 2, 10, 16, 12, 15],
        customers: 51,
        customersChange: '+6.3%',
        customersSpark: [3, 2, 9, 14, 10, 13],
        refunds: 2,
        refundsChange: '+1건',
        refundsPositive: false,
        refundsSpark: [0, 0, 0, 1, 1, 0],
        healthScore: 95,
        healthParts: [
            { label: '실시간 결제 성공률', value: '99.4%', tone: 'good' },
            { label: '평균 응답 시간', value: '14분', tone: 'accent' },
            { label: '오늘 환불 건수', value: '2건', tone: 'warn' }
        ],
        todos: [
            {
                id: 'todo-t1',
                title: '오후 4시 마감 전 출고 5건 확인',
                meta: '남은 시간 10분 · 842,000원',
                badge: '지금 확인',
                tone: 'warn'
            },
            {
                id: 'todo-t2',
                title: '김지은님 선물 포장 메모 확인',
                meta: '메시지 카드 동봉 요청',
                badge: '신규 주문',
                tone: 'accent'
            }
        ],
        topProducts: [
            {
                id: 'pt1',
                name: 'Modern Log Cabin 퀼트 (L)',
                category: '베딩 · 모던',
                amount: 992000,
                orders: 4
            },
            {
                id: 'pt2',
                name: '플라워 패치워크 퀼트 (L)',
                category: '베딩 · 시그니처',
                amount: 792000,
                orders: 4
            },
            {
                id: 'pt3',
                name: '데이지 패치 퀼트 (M)',
                category: '베딩 · 시즌',
                amount: 492000,
                orders: 3
            },
            {
                id: 'pt4',
                name: '스트라이프 쿠션 커버 세트',
                category: '리빙 · 쿠션',
                amount: 224000,
                orders: 5
            }
        ],
        schedule: [
            {
                id: 'st1',
                dayValue: '16시',
                dayUnit: '오늘',
                urgency: 'soon',
                title: '택배 집화 마감',
                meta: '미출고 5건 남음',
                amount: 842000
            },
            {
                id: 'st2',
                dayValue: '18시',
                dayUnit: '오늘',
                urgency: 'normal',
                title: '일일 매출 마감 리포트 발송',
                meta: '운영팀 슬랙 자동 알림',
                amount: 2500000
            }
        ],
        activity: transactions.slice(0, 5)
    },
    october: null
};

export function formatWon(value: number) {
    return Math.round(value).toLocaleString('ko-KR') + '원';
}

export function formatWonCompact(value: number) {
    const abs = Math.abs(value);
    if (abs >= 10000000) {
        return (value / 10000).toLocaleString('ko-KR', { maximumFractionDigits: 0 }) + '만';
    }
    if (abs >= 10000) {
        return Math.round(value / 10000).toLocaleString('ko-KR') + '만';
    }
    return Math.round(value).toLocaleString('ko-KR');
}

export function formatNumber(value: number) {
    return Math.round(value).toLocaleString('ko-KR');
}

export function getLabReport(period: Period) {
    const raw = rawReports[period];
    if (!raw) return null;

    const total = raw.sales.reduce((sum, n) => sum + n, 0) * 1000;
    const priorTotal = raw.prior.reduce((sum, n) => sum + n, 0) * 1000;
    const growth = (total / Math.max(1, priorTotal) - 1) * 100;
    const growthText = `${growth >= 0 ? '+' : '−'}${Math.abs(growth).toFixed(1)}%`;
    const computedSummary = `${raw.comparison}보다 매출이 ${Math.abs(growth).toFixed(1)}% ${growth >= 0 ? '늘었고' : '줄었고'}, ${raw.summaryLine}`;

    const kpis: KpiTileData[] = [
        {
            id: 'payout',
            label: period === 'previous' ? '정산 완료 금액' : '정산 예정 금액',
            value: raw.payoutReady,
            unit: '원',
            change: raw.payoutChange,
            positive: true,
            subtext:
                period === 'previous'
                    ? '11월 27일 입금 완료'
                    : period === 'week'
                      ? '12월 5일 · 7일 입금 예정'
                      : '12월 4일 매출 기준',
            spark: raw.sales,
            hero: true
        },
        {
            id: 'orders',
            label: '총 주문',
            value: raw.orders,
            unit: '건',
            change: raw.ordersChange,
            positive: true,
            subtext: `${raw.comparison} 대비`,
            spark: raw.ordersSpark
        },
        {
            id: 'customers',
            label: '구매 고객',
            value: raw.customers,
            unit: '명',
            change: raw.customersChange,
            positive: true,
            subtext: '재구매 비중 38%',
            spark: raw.customersSpark
        },
        {
            id: 'refunds',
            label: '환불',
            value: raw.refunds,
            unit: '건',
            change: raw.refundsChange,
            positive: raw.refundsPositive,
            subtext: `${raw.comparison} 대비`,
            spark: raw.refundsSpark
        }
    ];

    const previousWeek = rawReports.previous;
    const comparisonSeries = raw.comparisonSeries ?? {
        orders: previousWeek.ordersSpark,
        customers: previousWeek.customersSpark,
        refunds: previousWeek.refundsSpark
    };

    const summaryMetrics: KpiTileData[] = [
        {
            id: 'revenue',
            label: '총 매출',
            value: total,
            unit: '원',
            change: growthText,
            positive: growth >= 0,
            subtext: `${raw.comparison} 대비`,
            spark: raw.sales
        },
        ...kpis.slice(1)
    ];

    return {
        ...raw,
        summaryLine: computedSummary,
        total,
        priorTotal,
        growth,
        growthText,
        kpis,
        summaryMetrics,
        comparisonSeries,
        points: raw.labels.map((label, i) => ({
            label,
            current: raw.sales[i] * 1000,
            previous: raw.prior[i] * 1000
        }))
    };
}
