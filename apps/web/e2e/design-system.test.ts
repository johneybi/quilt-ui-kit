import { expect, test, type Page } from '@playwright/test';

async function expectNoHorizontalOverflow(page: Page) {
    const dimensions = await page.evaluate(async () => {
        await document.fonts.ready;
        const width = document.documentElement.clientWidth;
        const scroll = document.documentElement.scrollWidth;
        const overflowing =
            scroll > width
                ? Array.from(document.querySelectorAll('main *'))
                      .filter((element) => element.getBoundingClientRect().right > width)
                      .map((element) => element.tagName + '.' + element.classList.value)
                : [];
        return { width, scroll, overflowing };
    });
    expect(dimensions.scroll, dimensions.overflowing.join('\n')).toBeLessThanOrEqual(
        dimensions.width
    );
}

test('기존 탑·사이드 구조를 문서용으로 사용하고 오른쪽 패널을 강제하지 않는다', async ({
    page
}) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    // 광고가 앱 루트 밖에 추가한 프레임도 커뮤니티를 떠날 때 정리되어야 한다.
    await page.route('https://ads.damoang.net/ad.js', (route) =>
        route.fulfill({
            contentType: 'application/javascript',
            body: "const frame = document.createElement('iframe'); frame.id = 'test-ad'; document.documentElement.append(frame);"
        })
    );
    await page.goto('/');
    await expect(page.locator('#test-ad')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: '새로운 소식', exact: true })).toBeVisible();
    const logo = await page.locator('header img').getAttribute('src');
    const canvas = await page
        .locator('.snb-backdrop-left')
        .evaluate((element) => getComputedStyle(element).backgroundColor);
    await page.getByRole('link', { name: '디자인시스템', exact: true }).first().click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('디자인시스템');
    expect((await page.locator('header img').boundingBox())?.height).toBe(32);
    expect(await page.locator('header img').getAttribute('src')).toBe(logo);
    expect(
        await page
            .locator('.design-system-backdrop')
            .evaluate((element) => getComputedStyle(element).backgroundColor)
    ).not.toBe(canvas);
    const surfaces = await page.evaluate(() => ({
        main: getComputedStyle(document.querySelector('.design-system-backdrop')!).backgroundColor,
        header: getComputedStyle(document.querySelector('header')!).backgroundColor,
        blur: getComputedStyle(document.querySelector('header')!).backdropFilter,
        sidebar: getComputedStyle(document.querySelector('[data-slot="design-system-sidebar"]')!)
            .backgroundColor,
        sidebarBlur: getComputedStyle(
            document.querySelector('[data-slot="design-system-sidebar"]')!
        ).backdropFilter
    }));
    expect(surfaces.header).toBe(surfaces.sidebar);
    expect(surfaces.blur).toMatch(/blur\(/);
    expect(surfaces.blur).toBe(surfaces.sidebarBlur);
    expect(surfaces.main).not.toBe(surfaces.header);
    await expect(page.locator('[data-slot="design-system-sidebar"]')).toBeVisible();
    expect((await page.locator('[data-slot="design-system-sidebar"]').boundingBox())?.width).toBe(
        230
    );
    expect((await page.locator('main').boundingBox())!.width).toBeGreaterThan(1000);
    await expect(page.locator('[data-slot="design-system-shell"] aside')).toHaveCount(1);
    await expect(
        page.locator(
            '#widgets, [data-slot="widget-preview"], footer, iframe, script[src*="ads.damoang"]'
        )
    ).toHaveCount(0);
    await expect(page.getByRole('button', { name: '로그아웃', exact: true })).toHaveCount(0);
    const toc = page.getByRole('navigation', { name: '디자인시스템 목차', exact: true });
    const frame = page.locator('.design-system-backdrop');
    const frameBeforeScroll = await frame.boundingBox();
    await toc.getByRole('link', { name: '버튼', exact: true }).click();
    await expect(page).toHaveURL(/#components$/);
    await expect(toc.getByRole('link', { name: '버튼', exact: true })).toHaveAttribute(
        'aria-current',
        'location'
    );
    await expect(page.locator('header')).not.toHaveClass(/-translate-y-full/);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
    expect(await frame.boundingBox()).toEqual(frameBeforeScroll);
    expect(
        await frame.evaluate((element) => parseFloat(getComputedStyle(element).borderTopLeftRadius))
    ).toBeGreaterThan(0);
    expect(
        await page.locator('header').evaluate((element) => getComputedStyle(element).boxShadow)
    ).toBe('none');
    await page
        .locator('#components details')
        .first()
        .getByText('사용법 보기', { exact: true })
        .click();
    await expect(page.locator('#components details').first().locator('pre')).toContainText(
        'import { Button }'
    );
    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(page.locator('[data-slot="design-system-sidebar"]')).toBeVisible();
    await expectNoHorizontalOverflow(page);
});

test('라이브러리와 테마가 표시되고 새로고침 후 테마가 유지된다', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/design-system');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('디자인시스템');
    await expect(page.locator('header img[alt="Quilt"]')).toBeVisible();
    await expect(page.getByRole('heading', { name: '색상 토큰', exact: true })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
    await page.getByRole('button', { name: '다크 테마', exact: true }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.getByRole('button', { name: '다크 테마', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true'
    );
    await page.reload();
    await expect(page.getByRole('button', { name: '다크 테마', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true'
    );
    await page.getByRole('button', { name: '라이트 테마', exact: true }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.getByRole('button', { name: '시스템 테마', exact: true }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    expect(errors).toEqual([]);
});

test('게시판 검색·분류·정렬·페이지·상태가 함께 작동한다', async ({ page }) => {
    await page.goto('/design-system');
    const board = page.locator('#board-preview');
    await expect(board.locator('[data-slot="post-card-list"] > a')).toHaveCount(8);
    await board.getByRole('button', { name: '2페이지', exact: true }).click();
    await expect(board.getByRole('button', { name: '2페이지', exact: true })).toHaveAttribute(
        'aria-current',
        'page'
    );
    await board.getByRole('searchbox', { name: '제목 또는 글쓴이 검색' }).fill('TypeScript');
    await expect(board.locator('[data-slot="post-card-list"] > a')).toHaveCount(1);
    await expect(board.getByRole('link', { name: /TypeScript/ })).toBeVisible();
    await board.getByRole('searchbox').fill('찾을 수 없는 제목');
    await expect(board.getByText('검색 결과가 없어요')).toBeVisible();
    await board.getByRole('button', { name: '검색 초기화' }).click();
    await board.getByRole('button', { name: '질문', exact: true }).click();
    await expect(board.getByRole('button', { name: '질문', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true'
    );
    await board.getByRole('combobox', { name: '게시글 정렬' }).selectOption('comments');
    await board.getByRole('button', { name: '촘촘하게' }).click();
    await expect(board.getByRole('button', { name: '촘촘하게' })).toHaveAttribute(
        'aria-pressed',
        'true'
    );
    await board.getByRole('button', { name: '로딩', exact: true }).click();
    await expect(board.locator('[data-slot="post-list"]')).toHaveAttribute('aria-busy', 'true');
    await board.getByRole('button', { name: '빈 목록', exact: true }).click();
    await expect(board.getByText('아직 이야기가 없어요')).toBeVisible();
});

test('입력 오류, 공감과 답글 작성이 작동한다', async ({ page }) => {
    await page.goto('/design-system');
    await page.getByRole('button', { name: '입력 확인', exact: true }).click();
    await expect(page.getByLabel('제목 *', { exact: true })).toHaveAttribute(
        'aria-invalid',
        'true'
    );
    await page.getByLabel('제목 *', { exact: true }).fill('오늘의 이야기');
    await page.getByRole('button', { name: '입력 확인', exact: true }).click();
    await expect(page.getByText('입력값을 확인했어요. 프리뷰 예제입니다.')).toBeVisible();
    const comments = page.locator('#comments');
    await expect(comments.getByRole('button', { name: '댓글 등록', exact: true })).toBeDisabled();
    await comments
        .getByRole('button', { name: /댓글 공감/ })
        .first()
        .click();
    await expect(comments.getByRole('button', { name: /댓글 공감/ }).first()).toHaveAttribute(
        'aria-pressed',
        'true'
    );
    await comments.getByRole('button', { name: '답글', exact: true }).first().click();
    await expect(comments.getByText(/님에게 답글 남기기/)).toBeVisible();
    await comments.getByRole('textbox', { name: '답글 작성' }).fill('좋은 이야기 감사합니다!');
    await comments.getByRole('button', { name: '댓글 등록', exact: true }).click();
    await expect(comments.getByText('좋은 이야기 감사합니다!')).toBeVisible();
    await expect(comments.getByText('방금 전', { exact: true })).toBeVisible();
    await expect(comments.getByText('댓글이 프리뷰에 등록되었어요.')).toBeVisible();
});

test('모바일에서 가로 넘침 없이 게시판을 조작할 수 있다', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/design-system');
    await expect(page.locator('[data-slot="design-system-sidebar"]')).toBeHidden();
    expect((await page.locator('header img').boundingBox())?.height).toBe(24);
    await page.getByRole('button', { name: '목차 열기', exact: true }).click();
    await expect(page.getByRole('button', { name: '목차 열기', exact: true })).toHaveAttribute(
        'aria-expanded',
        'true'
    );
    await page
        .getByRole('navigation', { name: '모바일 디자인시스템 목차' })
        .getByRole('link', { name: '게시판 패턴' })
        .click();
    await expect(page.locator('#board-preview')).toBeVisible();
    await expect(page.getByRole('button', { name: '목차 열기', exact: true })).toHaveAttribute(
        'aria-expanded',
        'false'
    );
    await expectNoHorizontalOverflow(page);
    await page
        .locator('#board-preview')
        .getByRole('button', { name: '다음 페이지', exact: true })
        .click();
    await expect(
        page.locator('#board-preview').getByRole('button', { name: '2페이지', exact: true })
    ).toHaveAttribute('aria-current', 'page');
});

test('실제 게시판과 상세 댓글도 공통 컴포넌트를 사용한다', async ({ page }) => {
    await page.goto('/free');
    await expect(page.locator('[data-slot="post-card-list"] > a')).toHaveCount(20);
    await page.locator('[data-slot="post-card-list"] > a').first().click();
    await expect(page.locator('[data-slot="comment-thread"]')).toBeVisible();
    await page.getByRole('button', { name: '목록으로', exact: false }).click();
    await page.getByRole('link', { name: '2페이지', exact: true }).click();
    await expect(page).toHaveURL(/page=2/);
});
