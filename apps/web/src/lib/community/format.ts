export function formatCount(value: number): string {
    return new Intl.NumberFormat('ko-KR').format(Math.max(0, Number.isFinite(value) ? value : 0));
}

export function formatPostDate(value: string, now: Date = new Date()): string {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return '날짜 없음';
    const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
    if (minutes >= 0 && minutes < 1) return '방금 전';
    if (minutes >= 1 && minutes < 60) return `${minutes}분 전`;
    if (minutes >= 60 && minutes < 1_440) return `${Math.floor(minutes / 60)}시간 전`;
    return new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Asia/Seoul',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(date);
}
