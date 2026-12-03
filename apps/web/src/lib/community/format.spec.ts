import { describe, expect, it } from 'vitest';
import { formatCount, formatPostDate } from './format';

const now = new Date('2026-10-04T09:00:00+09:00');

describe('커뮤니티 표기', () => {
    it('숫자를 한국어 천 단위로 표시하고 잘못된 값은 0으로 처리한다', () => {
        expect(formatCount(12345)).toBe('12,345');
        expect(formatCount(-1)).toBe('0');
        expect(formatCount(Number.NaN)).toBe('0');
    });

    it('최근 게시글은 분과 시간으로 표시한다', () => {
        expect(formatPostDate('2026-10-04T08:59:40+09:00', now)).toBe('방금 전');
        expect(formatPostDate('2026-10-04T08:48:00+09:00', now)).toBe('12분 전');
        expect(formatPostDate('2026-10-04T07:00:00+09:00', now)).toBe('2시간 전');
    });

    it('오래된 날짜와 미래 날짜는 한국 시간의 실제 날짜로 표시한다', () => {
        expect(formatPostDate('2026-10-02T18:00:00Z', now)).toBe('2026. 10. 03.');
        expect(formatPostDate('2026-10-05T09:00:00+09:00', now)).toBe('2026. 10. 05.');
        expect(formatPostDate('not-a-date', now)).toBe('날짜 없음');
    });
});
