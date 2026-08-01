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

test('prototype 08 audits the exact framework request pathname', () => {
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

test('prototype 08 department category matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '08-department-category');

  await expect(page.locator('.department-category-prototype-canvas__image')).toBeVisible();
  await expect(page.getByRole('region', { name: '宏观经济部门子分类' })).toBeAttached();
  await expect(page.getByRole('button', { name: '筛选全部指标' })).toBeVisible();
  await expect(page.getByRole('button', { name: /查看.+/ })).toHaveCount(8);

  const firstIndicatorBox = await page
    .getByRole('button', { name: '查看地区生产总值' })
    .boundingBox();
  expect(firstIndicatorBox?.y).toBeGreaterThan(495);
  expect(firstIndicatorBox?.y).toBeLessThan(510);

  const capturePath = testInfo.outputPath('08-department-category.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '08-department-category',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/08-部门子分类-宏观经济.png'),
    actualPath: capturePath,
    referenceName: '08-部门子分类-宏观经济.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0.0299,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.0299);
  expect(result.finalResult).toBe('passed');
});

test('prototype 08 filters and opens indicators with real keyboard events', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '08-department-category');

  const quarterFilter = page.getByRole('button', { name: '筛选季度指标' });
  await quarterFilter.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: '筛选季度指标' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.department-category-indicator')).toHaveCount(1);

  const gdpIndicator = page.getByRole('button', { name: '查看地区生产总值' });
  await gdpIndicator.focus();
  await page.keyboard.press('Space');
  await expect(page.getByText('地区生产总值为演示指标', { exact: true })).toBeVisible();

  const monthFilter = page.getByRole('button', { name: '筛选月度指标' });
  await monthFilter.focus();
  await page.keyboard.press('Space');
  await expect(monthFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.department-category-indicator')).toHaveCount(7);

  const industrialIndicator = page.getByRole('button', {
    name: '查看规模以上工业增加值增速',
  });
  await industrialIndicator.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('规模以上工业增加值增速为演示指标', { exact: true })).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});

test('prototype 08 supports Enter and Space on the back control', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  await openPrototypeScene(page, '08-department-category');
  await page.route(
    (url) =>
      url.pathname === '/pages/region/departments' &&
      url.searchParams.get('prototypeVisual') === '1',
    (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!doctype html><title>部门列表</title>',
      }),
  );
  await page.goto('/pages/region/departments?prototypeVisual=1', { waitUntil: 'networkidle' });
  await page.goto(
    '/pages/region/department-category?prototypeScene=macroeconomy&prototypeVisual=1',
    { waitUntil: 'networkidle' },
  );
  const backButton = page.getByRole('button', { name: '返回' });
  await backButton.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/departments/);

  await page.goto(
    '/pages/region/department-category?prototypeScene=macroeconomy&prototypeVisual=1',
    { waitUntil: 'networkidle' },
  );
  await page.getByRole('button', { name: '返回' }).focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/departments/);
  expectCleanDiagnostics(diagnostics);
});
