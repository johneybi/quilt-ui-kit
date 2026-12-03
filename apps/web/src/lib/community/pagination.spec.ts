import { describe, expect, it } from 'vitest';
import { getPageItems, normalizePage } from './pagination';

describe('게시판 페이지 이동', () => {
    it('빈 목록과 작은 목록은 존재하는 페이지만 표시한다', () => {
        expect(getPageItems(1, 0)).toEqual([]);
        expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    });

    it('처음과 마지막에서 충분한 페이지를 유지한다', () => {
        expect(getPageItems(1, 20)).toEqual([1, 2, 3, 4, 5, 'end-gap', 20]);
        expect(getPageItems(20, 20)).toEqual([1, 'start-gap', 16, 17, 18, 19, 20]);
    });

    it('중간에서는 현재 페이지와 양옆, 처음과 마지막을 표시한다', () => {
        expect(getPageItems(10, 20)).toEqual([1, 'start-gap', 9, 10, 11, 'end-gap', 20]);
    });

    it('잘못된 페이지 값은 실제 범위로 보정한다', () => {
        expect(normalizePage(-2, 10)).toBe(1);
        expect(normalizePage(500, 10)).toBe(10);
        expect(normalizePage(Number.NaN, 0)).toBe(1);
        expect(normalizePage(3.9, 10)).toBe(3);
    });

    it('어느 페이지에서도 중복이나 범위를 벗어난 값이 없다', () => {
        for (const total of [8, 9, 20, 100]) {
            for (let page = 1; page <= total; page++) {
                const items = getPageItems(page, total);
                const numbers = items.filter((value): value is number => typeof value === 'number');
                expect(new Set(items).size).toBe(items.length);
                expect(numbers).toContain(page);
                expect(numbers.every((value) => value >= 1 && value <= total)).toBe(true);
                expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
            }
        }
    });
});
