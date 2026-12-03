import { expect, test } from '@playwright/test';

test('문서와 두 미리보기의 모드·팔레트·밀도가 독립적으로 적용된다', async ({ page }) => {
    await page.goto('/design-system');
    await page.getByRole('button', { name: '다크 테마', exact: true }).click();
    const left = page.getByRole('region', { name: '첫 번째 미리보기' });
    const right = page.getByRole('region', { name: '두 번째 미리보기' });
    const first = left.locator('[data-mode]');
    const second = right.locator('[data-mode]');
    const action = left.getByRole('link', { name: '전체 글 보기' });
    const color = () => action.evaluate((el) => getComputedStyle(el).backgroundColor);
    const row = left.locator('li a').first();

    await expect(first).toHaveCSS('color-scheme', 'light');
    await expect(second).toHaveCSS('color-scheme', 'dark');
    await expect(first).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    const trigger = left.getByRole('button', { name: '게시글 정렬' });
    await expect(trigger).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    const dusty = await color();
    await left.getByLabel('팔레트').selectOption('olive');
    await expect(action).toHaveCSS('background-color', 'rgb(82, 101, 38)');
    expect(await color()).not.toBe(dusty);
    await left.getByLabel('모드').selectOption('dark');
    await expect(action).toHaveCSS('background-color', 'rgb(197, 218, 138)');
    await page.getByRole('button', { name: '라이트 테마', exact: true }).click();
    await expect(first).toHaveCSS('color-scheme', 'dark');
    await expect(trigger).not.toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(page.locator('html')).not.toHaveClass(/dark/);

    for (const [density, height, padding] of [
        ['comfortable', '44px', '16px'],
        ['compact', '32px', '10px'],
        ['default', '36px', '16px']
    ]) {
        await left.getByLabel('밀도').selectOption(density);
        await expect(action).toHaveCSS('height', height);
        await expect(row).toHaveCSS('padding-top', padding);
        expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await expect(second).toHaveAttribute('data-density', 'compact');
    await expect(second).toHaveAttribute('data-palette', 'olive');
    await expect(right.locator('li a').first()).toHaveCSS('padding-top', '10px');

    await trigger.focus();
    await trigger.press('Enter');
    const menu = left.locator('[popover]');
    await expect(menu).toBeVisible();
    await expect(menu).toHaveCSS('color-scheme', 'dark');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    const oldHref = await row.getAttribute('href');
    await trigger.click();
    await menu.getByRole('button', { name: '댓글순' }).click();
    await expect(row).not.toHaveAttribute('href', oldHref!);
    await expect(right.locator('li a').first()).toHaveAttribute('href', oldHref!);
    await page.setViewportSize({ width: 360, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        360
    );
});
