import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const frameworkApiAllowlist = new Set(['/app-api/member/user/get']);

const isUnexpectedBackendRequest = (url: string) => {
  const { pathname } = new URL(url);
  const isAppApiPath = pathname === '/app-api' || pathname.startsWith('/app-api/');
  return isAppApiPath && !frameworkApiAllowlist.has(pathname);
};

const attachDiagnostics = (page: Page) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  page.on('request', (request) => {
    if (isUnexpectedBackendRequest(request.url())) {
      unexpectedBackendRequests.push(request.url());
    }
  });

  return { consoleErrors, unexpectedBackendRequests };
};

const expectCleanDiagnostics = ({
  consoleErrors,
  unexpectedBackendRequests,
}: ReturnType<typeof attachDiagnostics>) => {
  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
};

const routeStaticPage = async (page: Page, pathname: string, title: string) => {
  await page.route(
    (url) => url.pathname === pathname,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: `<!doctype html><title>${title}</title>`,
      }),
  );
};

const openIndicatorWithBackEntry = async (page: Page) => {
  await page.goto('/pages/region/department-category?prototypeVisual=1', {
    waitUntil: 'networkidle',
  });
  await page.evaluate(async () => {
    const uniApi = Reflect.get(window, 'uni') as {
      navigateTo: (options: {
        url: string;
        success: () => void;
        fail: (error: unknown) => void;
      }) => void;
    };
    await new Promise<void>((resolve, reject) => {
      uniApi.navigateTo({
        url: '/pages/region/indicator-detail?prototypeScene=regional-gdp&prototypeVisual=1',
        success: () => resolve(),
        fail: (error) => reject(error),
      });
    });
  });
  await page.waitForURL(/\/pages\/region\/indicator-detail/);
  await page.waitForLoadState('networkidle');
};

test('prototype 09 audits the exact framework request pathname', () => {
  const cases = [
    ['http://127.0.0.1:18300/app-api/member/user/get', false],
    ['http://127.0.0.1:18300/app-api/member/user/get?scope=profile', false],
    ['http://127.0.0.1:18300/app-api', true],
    ['http://127.0.0.1:18300/app-api/member/user/get-shadow', true],
    ['http://127.0.0.1:18300/app-api/member/user/get/child', true],
    ['http://127.0.0.1:18300/app-api/private?next=/app-api/member/user/get', true],
    ['http://127.0.0.1:18300/app-api/member/user/get?next=/app-api/private', false],
    ['http://127.0.0.1:18300/public?next=/app-api/member/user/get-shadow', false],
  ] as const;

  cases.forEach(([url, unexpected]) => {
    expect(isUnexpectedBackendRequest(url), url).toBe(unexpected);
  });
});

test('prototype 09 indicator detail matches the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2516 });
  await openPrototypeScene(page, '09-indicator-detail');

  await expect(page.locator('.indicator-detail-prototype-canvas__image')).toBeVisible();
  await expect(page.getByRole('region', { name: '地区生产总值指标详情' })).toBeAttached();
  await expect(page.getByRole('button', { name: '切换趋势周期' })).toBeVisible();
  await expect(page.getByRole('button', { name: '追问这个指标' })).toBeVisible();

  const rangeBox = await page.getByRole('button', { name: '切换趋势周期' }).boundingBox();
  const followupBox = await page.getByRole('button', { name: '追问这个指标' }).boundingBox();
  expect(rangeBox?.y).toBeGreaterThan(565);
  expect(rangeBox?.y).toBeLessThan(580);
  expect(followupBox?.y).toBeGreaterThan(1925);
  expect(followupBox?.y).toBeLessThan(1940);

  const capturePath = testInfo.outputPath('09-indicator-detail.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '09-indicator-detail',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/09-指标详情-地区生产总值.png',
    ),
    actualPath: capturePath,
    referenceName: '09-指标详情-地区生产总值.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0.0299,
  });

  expect(result.referenceSize).toEqual([853, 2516]);
  expect(result.actualSize).toEqual([853, 2516]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.0299);
  expect(result.finalResult).toBe('passed');
});

test('prototype 09 changes the trend range with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2516 });
  await openPrototypeScene(page, '09-indicator-detail');

  const rangeButton = page.getByRole('button', { name: '切换趋势周期' });
  await rangeButton.focus();
  await page.keyboard.press('Enter');
  await expect(rangeButton).toContainText('近4个季度');
  await expect(page.locator('.indicator-detail-chart__point')).toHaveCount(4);

  await rangeButton.focus();
  await page.keyboard.press('Space');
  await expect(rangeButton).toContainText('近6个季度');
  await expect(page.locator('.indicator-detail-prototype-canvas__image')).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});

test('prototype 09 opens the local follow-up route with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2516 });
  await openPrototypeScene(page, '09-indicator-detail');
  await routeStaticPage(page, '/pages/region/ai-chat', 'AI指标追问');

  const followupButton = page.getByRole('button', { name: '追问这个指标' });
  await followupButton.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(
    /\/pages\/region\/ai-chat\?prototypeScene=indicator-answer&prototypeVisual=1&indicator=GDP/,
  );

  await page.goto(
    '/pages/region/indicator-detail?prototypeScene=regional-gdp&prototypeVisual=1',
    { waitUntil: 'networkidle' },
  );
  await page.getByRole('button', { name: '追问这个指标' }).focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(
    /\/pages\/region\/ai-chat\?prototypeScene=indicator-answer&prototypeVisual=1&indicator=GDP/,
  );
  expectCleanDiagnostics(diagnostics);
});

test('prototype 09 supports Enter and Space on the back control', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2516 });
  await openPrototypeScene(page, '09-indicator-detail');

  await openIndicatorWithBackEntry(page);
  const backButton = page.getByRole('button', { name: '返回' });
  await backButton.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/department-category/);

  await openIndicatorWithBackEntry(page);
  await page.getByRole('button', { name: '返回' }).focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/department-category/);

  await page.goto(
    '/pages/region/indicator-detail?prototypeScene=regional-gdp&prototypeVisual=1',
    { waitUntil: 'networkidle' },
  );
  await page.getByRole('button', { name: '返回' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/department-category/);
  expectCleanDiagnostics(diagnostics);
});
