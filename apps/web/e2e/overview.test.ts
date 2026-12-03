import { expect, test } from '@playwright/test';

const url = '/design-system/examples/overview';

test('문서와 독립 대시보드 사이를 이동한다', async ({ page }) => {
    await page.goto('/design-system');
    const toc = page.getByRole('navigation', { name: '디자인시스템 목차', exact: true });
    await toc.getByRole('link', { name: '대시보드 예제' }).click();
    await page.getByRole('link', { name: 'Overview 열기' }).click();
    await expect(page.locator('header')).toHaveCount(1);
    await expect(page.locator('[data-slot="design-system-shell"]')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: '매출 현황' })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/#examples$/);
});

test('기간과 비교 금액, 주문 내역을 키보드로 확인한다', async ({ page }) => {
    await page.goto(url);
    const period = page.getByRole('button', { name: /기간 선택/ });
    const point = page.getByRole('button', { name: /12\.04, 최근 7일/ });
    await point.focus();
    const tooltip = page.getByText('2,382,000원', { exact: true });
    await expect(tooltip).toBeVisible();
    await point.press('Escape');
    await expect(tooltip).toBeHidden();
    await period.press('Enter');
    await page.getByRole('menuitem', { name: '직전 7일' }).press('Enter');
    await expect(page.locator('dl')).toContainText('10,862,000원');
    await expect(page.getByRole('button', { name: /11\.27, 직전 7일/ })).toBeVisible();
    await page.getByRole('button', { name: /강지호/ }).press('Enter');
    await expect(page.getByText(/주문번호 Q-1127/)).toBeVisible();
    await period.click();
    await page.getByRole('menuitem', { name: '10월' }).click();
    await page.getByRole('button', { name: '최근 7일 보기' }).click();
    await expect(page.locator('dl')).toContainText('12,840,000원');
});

test('좁은 화면에서 메뉴를 열고 포커스를 돌려받는다', async ({ page }) => {
    await page.goto(url);
    for (const width of [1440, 1024, 375, 320]) {
        await page.setViewportSize({ width, height: 840 });
        await expect(page.getByRole('heading', { name: '최근 활동' })).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    const menu = page.getByRole('button', { name: '메뉴 열기' });
    await menu.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await menu.click();
    await page.getByRole('link', { name: '주문', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByRole('heading', { name: '최근 주문과 환불' })).toBeVisible();
});
