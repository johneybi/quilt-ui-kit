export type PageItem = number | 'start-gap' | 'end-gap';

export function normalizePage(page: number, totalPages: number): number {
    const total = Number.isFinite(totalPages) ? Math.max(1, Math.floor(totalPages)) : 1;
    return Math.min(total, Math.max(1, Number.isFinite(page) ? Math.floor(page) : 1));
}

export function getPageItems(page: number, totalPages: number): PageItem[] {
    const total = Number.isFinite(totalPages) ? Math.max(0, Math.floor(totalPages)) : 0;
    if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
    const current = normalizePage(page, total);
    const start = Math.max(2, Math.min(current - 1, total - 4));
    const end = Math.min(total - 1, Math.max(current + 1, 5));
    const items: PageItem[] = [1];
    if (start > 2) items.push('start-gap');
    for (let value = start; value <= end; value++) items.push(value);
    if (end < total - 1) items.push('end-gap');
    items.push(total);
    return items;
}
