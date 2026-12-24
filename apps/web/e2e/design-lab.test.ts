import { expect, test } from '@playwright/test';

const lab = '/design-system/examples/design-lab';

test('미리보기 필터에서 모든 Atoms를 비교하고 선택 상자 원본을 연다', async ({ page }) => {
    await page.goto(lab + '?view=atomic&level=Atoms&item=선택%20상자');
    await page.getByLabel('미리보기만 보기').check();
    const atoms = page
        .locator('aside details')
        .filter({ has: page.locator('summary', { hasText: 'Atoms' }) });
    await expect(atoms.locator('a .live')).toHaveCount(32);
    await page.getByLabel('UI 검색').fill('선택 상자');
    await page.getByLabel('출처 필터').selectOption('Q');
    await expect(atoms.locator('a')).toHaveCount(1);
    const a = page.getByRole('region', { name: 'A 시안' });
    await a.getByLabel('게시글 정렬').selectOption('popular');
    await a.getByLabel('A 조합 보기').click();
    await expect(a.locator('li').first()).toContainText('공감 52');
    await a.getByLabel('게시글 정렬').selectOption('comments');
    await expect(a.locator('li').first()).toContainText('댓글 42');
    await expect(
        page.getByRole('region', { name: 'B 시안' }).getByLabel('게시글 정렬')
    ).toHaveValue('latest');
    await page.locator('summary', { hasText: 'QUILT 원본 미리보기' }).click();
    await expect(page.locator('iframe')).toHaveAttribute(
        'src',
        'http://127.0.0.1:5213/design-system#boards'
    );
});

for (const [level, count] of [
    ['Atoms', 32],
    ['Molecules', 112],
    ['모션과 조작 상태', 17]
] as const) {
    test(level + ' 전체의 세 시안을 모두 렌더링하고 해부한다', async ({ page }) => {
        test.setTimeout(360000);
        await page.goto(
            lab +
                (level === '모션과 조작 상태'
                    ? '?view=motion&item=초기%20진입%20순서'
                    : '?view=atomic&level=' + level)
        );
        const section = page
            .locator('aside details')
            .filter({ has: page.locator('summary', { hasText: level }) });
        const entries = section.locator('a');
        await expect(entries).toHaveCount(count);
        const a = page.getByRole('region', { name: 'A 시안' });
        const picker = a.getByLabel('A 시안 선택');
        const parts = a.locator('.parts button');
        for (let i = 0; i < count; i++) {
            const link = entries.nth(i);
            const name = await link.evaluate((el) => el.firstChild?.textContent?.trim());
            await test.step(name || String(i), async () => {
                await link.evaluate((el) => el.scrollIntoView({ block: 'center' }));
                await link.click();
                await expect(page.locator('h1')).toHaveText(name!);
                await expect(picker.locator('option')).toHaveCount(3);
                await page.getByRole('button', { name: '해부', exact: true }).click();
                await a.getByLabel('A 조합 보기').click();
                for (let index = 0; index < 3; index++) {
                    await picker.selectOption({ index });
                    await expect(parts.nth(1)).toBeVisible();
                    await parts.nth(1).focus();
                    await expect(parts.nth(1)).toHaveAttribute('aria-pressed', 'true');
                    await expect(a.locator('[data-inspected]')).toBeVisible();
                }
            });
        }
    });
}

test('전체 폭 카드의 펼침과 재생은 다른 시안과 입력 상태에 영향을 주지 않는다', async ({
    page
}) => {
    await page.goto(lab + '?item=전체%20폭%20카드');
    const a = page.getByRole('region', { name: 'A 시안' });
    const b = page.getByRole('region', { name: 'B 시안' });
    const more = a.getByRole('button', { name: '4건 더 보기' });
    await more.click();
    await expect(a.locator('.row')).toHaveCount(6);
    await expect(b.locator('.row')).toHaveCount(2);
    await page.getByLabel('진입 재생').click();
    await expect(a.locator('.row')).toHaveCount(6);
    await a.getByRole('button', { name: '접기' }).click();
    await expect(a.locator('.row')).toHaveCount(2);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.getByLabel('진입 재생')).toBeDisabled();
    await more.click();
    await expect(a.locator('.row')).toHaveCount(6);
    await expect
        .poll(() =>
            a.locator('.canvas').evaluate((el) => el.getAnimations({ subtree: true }).length)
        )
        .toBe(0);
    await page.getByRole('link', { name: '모션', exact: true }).click();
    await expect(page.locator('aside details a')).toHaveCount(17);
});

test('조합에서 공용 요소로 이동하고 A와 B 입력 상태를 분리한다', async ({ page }) => {
    await page.goto(lab + '?view=atomic&level=Molecules&item=수량%20증감기');
    const a = page.getByRole('region', { name: 'A 시안' });
    const b = page.getByRole('region', { name: 'B 시안' });
    await a.getByLabel('수량 증가').click();
    await a.getByLabel('A 조합 보기').click();
    await expect(a).toContainText('24,000원');
    await expect(b.locator('output')).toHaveText('1');
    await page.goto(lab + '?view=atomic&item=단축키%20안내');
    await page.getByRole('button', { name: '해부', exact: true }).click();
    await a.getByRole('button', { name: '키캡', exact: true }).click();
    await a.getByRole('link', { name: '키캡' }).click();
    await expect(page.locator('h1')).toHaveText('키캡');
    await expect(a.locator('kbd').first()).toBeVisible();
});

test('시안별 모드 선택과 차트 키보드 탐색을 독립적으로 유지한다', async ({ page }) => {
    const a = page.getByRole('region', { name: 'A 시안' });
    const b = page.getByRole('region', { name: 'B 시안' });
    await page.goto(lab + '?item=모드%20전환');
    await a.getByRole('button', { name: '다크' }).click();
    await expect(a).toContainText('다크 모드');
    await expect(b).toContainText('라이트 모드');
    await page.goto(lab + '?item=데이터%20포인트%20탐색');
    const slider = a.getByRole('slider');
    await slider.press('End');
    await expect(slider).toHaveAttribute('aria-valuenow', '6');
    await slider.press('ArrowLeft');
    await expect(slider).toHaveAttribute('aria-valuenow', '5');
    await expect(b.getByRole('slider')).toHaveAttribute('aria-valuenow', '3');
    await a.getByRole('button', { name: '표 보기' }).click();
    await expect(a.getByRole('row')).toHaveCount(7);
});

test('인벤토리 검색 결과에서 원본과 실험 대상에 접근한다', async ({ page }) => {
    await page.goto('/design-system');
    await page.getByRole('link', { name: 'Design Lab 열기' }).click();
    await expect(page.locator('aside details a').nth(299)).toBeAttached();
    await page.getByLabel('출처 필터').selectOption('Q');
    await page.getByLabel('UI 검색').fill('댓글 공감');
    await page.getByRole('link', { name: '댓글 반응', exact: true }).click();
    await expect(page.getByRole('heading', { name: '댓글 반응' })).toBeVisible();
    await expect(page.getByRole('link', { name: /기존 QUILT/ })).toHaveAttribute(
        'href',
        'http://127.0.0.1:5213/design-system#comments'
    );
    await page.reload();
    await expect(page.getByRole('heading', { name: '댓글 반응' })).toBeVisible();
});

test('양쪽 시안의 입력은 독립적이고 배경과 너비는 함께 바뀐다', async ({ page }) => {
    await page.goto(lab);
    const a = page.getByRole('region', { name: 'A 시안' });
    const b = page.getByRole('region', { name: 'B 시안' });
    await a.getByLabel('매출 기간').selectOption('today');
    await expect(b.getByLabel('매출 기간')).toHaveValue('week');
    await page.getByLabel('미리보기 너비').selectOption({ label: '390px' });
    await page.getByRole('button', { name: '격자' }).click();
    for (const region of [a, b]) {
        await expect(region.locator('[data-bg]')).toHaveCSS('width', '390px');
        await expect(region.locator('[data-bg]')).toHaveCSS('background-image', /radial-gradient/);
    }
    await page.getByRole('button', { name: '비교 초기화' }).click();
    await expect(a.getByLabel('매출 기간')).toHaveValue('week');
});

test('Atomic 관점은 같은 항목을 여러 역할에 표시하고 상하위 조합을 양방향으로 연결한다', async ({
    page
}) => {
    await page.goto(lab + '?view=atomic');
    const items = page.locator('aside details a');
    await expect(items.nth(299)).toBeAttached();
    const hrefs = await items.evaluateAll((links) =>
        links.map((link) => link.getAttribute('href'))
    );
    expect(new Set(hrefs).size).toBeGreaterThanOrEqual(300);
    await expect(items.filter({ hasText: '지표 카드' })).toHaveCount(2);
    const graph = page.locator('main details').filter({ hasText: '구성 관계' });
    await graph.getByRole('link', { name: /스파크라인/ }).click();
    await expect(page.locator('h1')).toHaveText('스파크라인');
    await graph.getByRole('link', { name: /지표 카드/ }).click();
    await expect(page.locator('h1')).toHaveText('지표 카드');
    await page.getByRole('link', { name: 'UI 분류' }).click();
    await expect(items.filter({ hasText: '지표 카드' })).toHaveCount(1);
});

test('구성 분석은 렌더링된 시안과 테마를 따라가고 조합 전환 시 입력을 유지한다', async ({
    page
}) => {
    await page.goto(lab);
    const a = page.getByRole('region', { name: 'A 시안' });
    const panel = a.getByRole('group', { name: 'A 구성 분석' });
    await a.getByLabel('매출 기간').selectOption('today');
    await page.getByRole('button', { name: '해부', exact: true }).click();
    await expect(panel).toContainText('--surface-solid');
    await a.getByRole('button', { name: 'A 조합 보기' }).click();
    await expect(a.getByLabel('매출 기간')).toHaveValue('today');
    await expect(a).toContainText('스토어 개요');
    await panel.getByRole('button', { name: '증감' }).hover();
    await expect(a.locator('[data-inspected]')).toHaveClass(/delta/);
    await panel.getByRole('button', { name: '제목' }).focus();
    await expect(a.locator('[data-inspected]')).toHaveText('총 매출');
    const value = await panel.locator('dd').first().innerText();
    await page.getByRole('button', { name: '다크 모드로 전환' }).click();
    await expect(panel.locator('dd').first()).not.toHaveText(value);
    await a.getByLabel('A 시안 선택').selectOption({ label: '숫자 중심' });
    await expect(panel.getByRole('button', { name: '추이선' })).toHaveCount(0);
    await expect(panel).toContainText('--surface-solid');
    await page.getByRole('button', { name: '해부', exact: true }).click();
    await expect(page.locator('[data-inspected]')).toHaveCount(0);
});

test('각 실험의 시안을 바꿔도 실제 요소를 선택할 수 있다', async ({ page }) => {
    await page.goto(lab);
    const links = page.locator('aside > a.entry');
    await expect(links.first()).toBeVisible();
    const names = await links.allTextContents();
    const a = page.getByRole('region', { name: 'A 시안' });
    const inspector = a.getByRole('group', { name: 'A 구성 분석' });
    for (const [index, name] of names.entries()) {
        await links.nth(index).click();
        await expect(page.locator('h1')).toHaveText(name.trim());
        await page.getByRole('button', { name: '해부', exact: true }).click();
        await a.getByRole('button', { name: 'A 조합 보기' }).click();
        const picker = a.getByLabel('A 시안 선택');
        for (let i = 0; i < (await picker.locator('option').count()); i++) {
            await picker.selectOption({ index: i });
            await expect(inspector.getByRole('button').nth(1)).toBeVisible();
            await inspector.getByRole('button').nth(1).focus();
            await expect(inspector.getByRole('button').nth(1)).toHaveAttribute(
                'aria-pressed',
                'true'
            );
            await expect(a.locator('[data-inspected]')).toBeVisible();
        }
    }
});

test('168개 패턴을 A와 B에서 재생하고 좁은 화면에서도 패턴을 이동한다', async ({ page }) => {
    test.setTimeout(150_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(lab + '?view=motion&lab=patterns');
    await page.getByRole('link', { name: '누름과 복원 재생' }).click();
    await page.getByRole('button', { name: 'A/B 비교' }).click();
    const picker = page.getByLabel('패턴 선택');
    const names = await picker.locator('option').allTextContents();
    expect(names.length).toBe(168);
    for (const name of names) {
        await picker.selectOption({ label: name });
        await expect(page.locator('main h2')).toHaveText(name);
        const stages = page.locator('.pattern-stage');
        await expect(stages).toHaveCount(2);
        const first = await stages.first().elementHandle();
        if (!first) throw new Error(name + ' A 시안 누락');
        await page.getByRole('button', { name: /동시 재생/ }).click();
        await expect.poll(() => first.evaluate((el) => !el.isConnected)).toBe(true);
        await first.dispose();
        expect(
            await stages.evaluateAll((els) =>
                els.every((el) => el.childElementCount > 0 && el.clientHeight > 0)
            ),
            name
        ).toBe(true);
        expect(
            await page.locator('main').evaluate((el) => el.scrollWidth - el.clientWidth),
            name
        ).toBeLessThanOrEqual(1);
        expect(errors, name).toEqual([]);
    }
});

test('토큰을 수정하고 패턴으로 돌아가면 실제 시차와 재생 시간이 달라진다', async ({ page }) => {
    await page.goto(lab + '?view=motion&lab=patterns&pattern=목록%20등장%20순서');
    await page.getByRole('button', { name: 'A/B 비교' }).click();
    await page.getByRole('link', { name: '토큰 조절 →' }).click();
    await page.getByLabel('A 지속 시간').press('ArrowRight');
    await page.getByLabel('A 항목 간 시차').press('ArrowRight');
    await page.getByLabel('재생 속도').selectOption({ label: '0.25×' });
    await page.getByRole('link', { name: /비교로 돌아가기/ }).click();
    await page.getByRole('button', { name: /동시 재생/ }).click();
    const timings = await page.locator('.pattern-stage').evaluateAll((stages) =>
        stages.map((stage) =>
            stage.getAnimations({ subtree: true }).map((animation) => {
                const timing = animation.effect!.getTiming();
                return [Math.round(Number(timing.duration)), Math.round(timing.delay ?? 0)];
            })
        )
    );
    expect(timings).toEqual([
        [
            [920, 0],
            [920, 160],
            [920, 320],
            [920, 480]
        ],
        [
            [1440, 0],
            [1440, 140],
            [1440, 280],
            [1440, 420]
        ]
    ]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect
        .poll(() =>
            page
                .locator('.pattern-stage')
                .evaluateAll(
                    (stages) => stages.flatMap((s) => s.getAnimations({ subtree: true })).length
                )
        )
        .toBe(0);
});

test('패턴의 드래그 취소와 서랍 초점 복귀, 스트리밍 중단을 독립적으로 처리한다', async ({
    page
}) => {
    await page.goto(lab + '?view=motion&lab=patterns&pattern=이동%20취소');
    await page.getByRole('button', { name: 'A/B 비교' }).click();
    const a = page.getByRole('region', { name: 'A 패턴' });
    const b = page.getByRole('region', { name: 'B 패턴' });
    const handle = a.getByRole('button', { name: /기획/ });
    await handle.hover();
    const area = (await handle.boundingBox())!;
    await page.mouse.down();
    await page.mouse.move(area.x + 20, area.y + 70, { steps: 4 });
    await page.keyboard.press('Escape');
    await page.mouse.up();
    await expect(a.getByRole('status')).toHaveText('이동 취소');
    await expect(handle).toContainText('1');
    await handle.press('ArrowDown');
    await expect(handle).toContainText('2');
    await expect(b.getByRole('button', { name: /기획/ })).toContainText('1');
    const picker = page.getByLabel('패턴 선택');
    await picker.selectOption({ label: '서랍 진입과 이탈' });
    const trigger = a.getByRole('button', { name: /상세 보기/ });
    await trigger.click();
    await expect(a.getByRole('button', { name: '닫기 ×' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await picker.selectOption({ label: '부분 결과 중단' });
    await page.getByRole('button', { name: /동시 재생/ }).click();
    await expect(a.getByText('요청을')).toBeVisible();
    await a.getByRole('button', { name: '중단', exact: true }).click();
    const stopped = await a.innerText();
    await expect(b.getByText('기록할게요.')).toBeVisible();
    expect(await a.innerText()).toBe(stopped);
});

test('거래 탭의 위치와 키보드 초점이 유지되고 마지막 요청만 표시된다', async ({ page }) => {
    const a = page.getByRole('region', { name: 'A 시안' });
    const tab = (label: string) => a.getByRole('tab', { name: label });
    const top = () => a.getByRole('tablist').evaluate((el) => el.getBoundingClientRect().top);
    await page.goto(lab + '?view=motion&item=탭%20전환');
    await tab('전체').focus();
    await a.locator('.study').evaluate(async (el) => {
        await Promise.allSettled(el.getAnimations().map((animation) => animation.finished));
    });
    const start = await top();
    await tab('전체').press('End');
    await expect(tab('환불')).toBeFocused();
    await expect(a.getByRole('tabpanel')).not.toContainText('노트');
    await expect(a.getByRole('tabpanel')).toContainText('스티커');
    await expect.poll(top).toBeCloseTo(start, 0);
    await tab('환불').press('Home');
    await expect(tab('전체')).toBeFocused();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(lab + '?view=motion&item=비동기%20전환');
    await expect(a.getByRole('status')).toHaveText('전체 3건');
    const before = await top();
    await tab('주문').click();
    await tab('환불').click();
    await expect(a.getByRole('status')).toHaveText('환불 불러오는 중');
    expect(await top()).toBeCloseTo(before, 0);
    await expect(a.getByRole('status')).toHaveText('환불 1건');
    expect(await top()).toBeCloseTo(before, 0);
    await expect(a.getByRole('tabpanel')).toHaveAttribute('aria-busy', 'false');
});

test('서랍은 Esc로 닫으면 열기 버튼에 복귀하고 Tab으로 벗어나면 다음 시안을 가리지 않는다', async ({
    page
}) => {
    await page.goto(lab + '?view=motion&item=서랍%20진입과%20이탈');
    const a = page.getByRole('region', { name: 'A 시안' });
    const trigger = a.getByRole('button', { name: '주문 상세 열기' });
    const panel = a.getByRole('dialog');
    await trigger.click();
    await expect(panel.getByRole('button', { name: '닫기' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await trigger.click();
    await page.keyboard.press('Tab');
    await expect(panel).toHaveCount(0);
    await expect(page.getByLabel('B 시안 선택')).toBeFocused();
});

test('모션 후보 복사와 장면 변경, 동작 감소를 함께 확인한다', async ({ page }) => {
    await page.goto(lab + '?view=motion&item=탭%20전환');
    await page.getByLabel('모션 도구').getByRole('link', { name: 'Foundations' }).click();
    await page.getByRole('button', { name: 'A/B 비교' }).click();
    const duration = page.getByLabel('A 지속 시간');
    await expect(duration).toHaveValue('220');
    await duration.press('ArrowRight');
    await expect(page.getByLabel('B 지속 시간')).toHaveValue('360');
    await page.getByLabel('A 설정을 B에 복사').click();
    await expect(page.getByLabel('B 지속 시간')).toHaveValue('230');
    await page.getByLabel('B 가속도').selectOption({ label: '스프링' });
    await expect(page.getByLabel('B 감쇠')).toBeVisible();
    await page.getByLabel('재생 속도').selectOption({ label: '0.25×' });
    await page.getByRole('button', { name: '동시 재생' }).click();
    const animations = () =>
        page
            .locator('.stage')
            .evaluateAll((stages) =>
                stages.map((stage) => stage.getAnimations({ subtree: true }).length)
            );
    expect(await animations()).toEqual([3, 3]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.getByRole('button', { name: '동시 재생' })).toBeDisabled();
    expect(await animations()).toEqual([0, 0]);
    await page.getByRole('link', { name: '패턴 인벤토리' }).click();
    await expect(page.locator('main details')).toHaveCount(21);
    const names = await page.locator('main li strong').allTextContents();
    expect(new Set(names).size).toBe(168);
    await page.getByLabel('패턴 검색').fill('응답 시작');
    await expect(page.locator('main li')).toHaveCount(1);
    await page.getByRole('link', { name: '목록 진입 실험' }).click();
    await expect(duration).toHaveValue('230');
    await page.setViewportSize({ width: 360, height: 800 });
    for (const scene of ['토스트', '선택 이동', '버튼 누름', '목록 진입']) {
        await page.getByRole('button', { name: scene, exact: true }).click();
        expect(
            await page.locator('main').evaluate((el) => el.scrollWidth - el.clientWidth)
        ).toBeLessThanOrEqual(1);
    }
});

test('기본 움직임 63개의 중간 프레임과 모바일 폭을 확인한다', async ({ page }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(lab + '?view=motion&lab=primitives');
    const picker = page.getByLabel('실험 항목');
    await expect(picker.locator('option')).toHaveCount(63);
    const names = await picker.locator('option').allTextContents();
    expect(new Set(names).size).toBe(63);
    await expect(page.locator('.panel')).toHaveCount(1);
    const scrubber = page.getByLabel('재생 위치', { exact: true });
    for (const name of names) {
        await picker.selectOption({ label: name });
        await expect(page.locator('main h1')).toHaveText(name);
        const frames = await scrubber.evaluate(async (element) => {
            const slider = element as HTMLInputElement;
            const snapshots = [];
            for (const fraction of [0, 0.38, 0.72]) {
                slider.value = String(Math.round(Number(slider.max) * fraction));
                slider.dispatchEvent(new Event('input', { bubbles: true }));
                await new Promise(requestAnimationFrame);
                snapshots.push(
                    Array.from(document.querySelectorAll('[data-paint]'), (sample) => {
                        const style = getComputedStyle(sample);
                        return [
                            sample.textContent,
                            style.transform,
                            style.opacity,
                            style.filter,
                            style.clipPath,
                            style.borderRadius,
                            style.boxShadow,
                            style.strokeDashoffset
                        ].join(' ');
                    }).join('/')
                );
            }
            return snapshots;
        });
        expect(new Set(frames).size, name).toBeGreaterThan(1);
        expect(
            await page.locator('main').evaluate((el) => el.scrollWidth - el.clientWidth),
            name
        ).toBeLessThanOrEqual(1);
    }
    expect(errors).toEqual([]);
});

test('Foundations 프리셋을 기본 동작과 패턴에서 공유하고 비교를 켜고 끈다', async ({ page }) => {
    await page.goto(lab + '?view=motion&lab=tokens&foundation=duration');
    const picker = page.getByLabel('실험 항목');
    await expect(picker.locator('option')).toHaveCount(21);
    for (const name of (await picker.locator('option').allTextContents()).slice(1)) {
        await picker.selectOption({ label: name });
        await expect(page.locator('main h1')).toHaveText(name);
        await page.locator('.presets button').first().click();
        await expect(page.locator('.presets button').first()).toHaveAttribute(
            'aria-pressed',
            'true'
        );
    }
    await picker.selectOption({ label: 'Duration' });
    await page.getByRole('button', { name: '480ms' }).click();
    await picker.selectOption({ label: 'Cubic Bezier' });
    await page.getByRole('button', { name: 'Ease In Out' }).click();
    await page.getByRole('link', { name: 'Primitives', exact: true }).click();
    await expect(page.getByLabel('A 지속 시간')).toHaveValue('480');
    await expect(page.getByLabel('A 제어점 X₁')).toHaveValue('0.45');
    const toggle = page.getByRole('button', { name: 'A/B 비교' });
    await toggle.click();
    await expect(page.getByLabel('B 지속 시간')).toHaveValue('360');
    await toggle.click();
    await page.getByRole('link', { name: '패턴 인벤토리' }).click();
    await page.getByRole('link', { name: '누름과 복원 재생' }).click();
    await expect(page.locator('.pattern-stage')).toHaveCount(1);
    await expect(page.locator('.previews header')).toContainText('480 ms');
});
