import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const frameworkApiAllowlist = new Set(['/app-api/member/user/get']);
const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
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

test('prototype 03 audits the exact framework request pathname', () => {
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

test('prototype 03 search results match the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '03-data-search-results');

  await expect(page.getByText('全部数据', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('searchbox', { name: '搜索指标、板块或部门' }).locator('input'),
  ).toHaveValue('经济');
  await expect(page.getByText('搜索结果', { exact: true })).toBeVisible();
  await expect(page.getByText('找到4项', { exact: true })).toBeVisible();
  await expect(page.getByText('与“经济”相关', { exact: true })).toBeVisible();
  await expect(page.locator('.data-search-result')).toHaveCount(4);
  await expect(page.getByText('经济态势', { exact: true })).toBeVisible();
  await expect(page.getByText('地区生产总值', { exact: true })).toBeVisible();
  await expect(page.getByText('一般公共预算收入', { exact: true })).toBeVisible();
  await expect(page.getByText('数字政府服务能力综合得分', { exact: true })).toBeVisible();
  await expect(page.getByText('已展示全部搜索结果', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('03-data-search-results.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '03-data-search-results',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/03-全部数据-搜索结果.png'),
    actualPath: capturePath,
    referenceName: '03-全部数据-搜索结果.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('prototype 03 shell and clear controls use real Enter and Space events', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '03-data-search-results');
    const prototypeOrigin = new URL(page.url()).origin;

    const sectorTab = page.getByRole('button', { name: '切换到按板块' });
    await sectorTab.focus();
    await page.keyboard.press(key);
    await expect(sectorTab).toHaveAttribute('aria-pressed', 'true');
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    const filterButton = page.getByRole('button', { name: '筛选全部数据' });
    await filterButton.focus();
    await page.keyboard.press(key);
    await expect(page.getByText('当前展示全部搜索结果', { exact: true })).toBeVisible();
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    const clearButton = page.getByRole('button', { name: '清空搜索关键词' });
    await clearButton.focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(/prototypeScene=sector/);
    await expect(page.getByText('主题板块', { exact: true })).toBeVisible();
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    await openPrototypeScene(page, '03-data-search-results');
    const departmentTab = page.getByRole('button', { name: '切换到按部门' });
    await departmentTab.focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(/prototypeScene=department/);
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 03 search confirm and result rows stay same-origin', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  await openPrototypeScene(page, '03-data-search-results');
  const prototypeOrigin = new URL(page.url()).origin;
  const nativeSearchInput = page
    .getByRole('searchbox', { name: '搜索指标、板块或部门' })
    .locator('input');
  await nativeSearchInput.fill('经济');
  await nativeSearchInput.press('Enter');
  await expect(page).toHaveURL(/prototypeScene=search-results/);
  expect(new URL(page.url()).searchParams.get('keyword')).toBe('经济');
  expect(new URL(page.url()).origin).toBe(prototypeOrigin);

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '03-data-search-results');
    await page.getByRole('button', { name: '查看经济态势搜索结果' }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(
      /\/pages\/region\/sector-detail\?.*prototypeScene=economic-situation/,
    );
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    await openPrototypeScene(page, '03-data-search-results');
    await page.getByRole('button', { name: '查看地区生产总值搜索结果' }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(/\/pages\/region\/indicator-detail\?.*prototypeScene=regional-gdp/);
    await expect(page.getByText('地区生产总值', { exact: true }).first()).toBeVisible();
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    await openPrototypeScene(page, '03-data-search-results');
    await page.getByRole('button', { name: '查看一般公共预算收入搜索结果' }).focus();
    await page.keyboard.press(key);
    await expect(page.getByText('一般公共预算收入详情为演示入口', { exact: true })).toBeVisible();
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    await openPrototypeScene(page, '03-data-search-results');
    await page.getByRole('button', { name: '查看数字政府服务能力综合得分搜索结果' }).focus();
    await page.keyboard.press(key);
    await expect(
      page.getByText('数字政府服务能力综合得分详情为演示入口', { exact: true }),
    ).toBeVisible();
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 03 returns home with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '03-data-search-results');
    const prototypeOrigin = new URL(page.url()).origin;
    await page.getByRole('button', { name: '返回' }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(`${prototypeOrigin}/`);
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});
