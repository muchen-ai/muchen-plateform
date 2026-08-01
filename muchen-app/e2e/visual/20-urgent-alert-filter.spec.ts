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

test('prototype 20 request audit rejects app API root and allowlist lookalikes', () => {
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api')).toBe(true);
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api/member/user/get-shadow')).toBe(
    true,
  );
  expect(
    isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api/member/user/get/child'),
  ).toBe(true);
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1:18300/app-api/private?next=/app-api/member/user/get',
    ),
  ).toBe(true);
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1:18300/app-api/member/user/get?next=/app-api/private',
    ),
  ).toBe(false);
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1:18300/public?next=/app-api/member/user/get-shadow',
    ),
  ).toBe(false);
});

test('prototype 20 urgent filter matches the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '20-urgent-alert-filter');

  await expect(page.locator('.urgent-alert-prototype-canvas')).toBeVisible();
  await expect(page.getByText('已筛选“紧急”预警，共1条', { exact: true })).toBeVisible();
  await expect(page.getByText('固定资产投资增长率连续回落', { exact: true })).toBeVisible();
  await expect(page.getByText('招商资金到位率低于序时进度', { exact: true })).toHaveCount(0);

  const capturePath = testInfo.outputPath('20-urgent-alert-filter.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '20-urgent-alert-filter',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/20-数据预警-紧急筛选.png'),
    actualPath: capturePath,
    referenceName: '20-数据预警-紧急筛选.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 20 filter controls support Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '20-urgent-alert-filter');
  const prototypeOrigin = new URL(page.url()).origin;

  await page.getByRole('button', { name: '较高 5' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('已筛选“较高”预警，共5条', { exact: true })).toBeVisible();
  await expect(page.getByText('招商资金到位率低于序时进度', { exact: true })).toBeVisible();
  await expect(page.getByText('固定资产投资增长率连续回落', { exact: true })).toHaveCount(0);
  expect(new URL(page.url()).origin).toBe(prototypeOrigin);

  await page.getByRole('button', { name: '紧急 1' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByText('已筛选“紧急”预警，共1条', { exact: true })).toBeVisible();
  await expect(page.getByText('固定资产投资增长率连续回落', { exact: true })).toBeVisible();
  expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  expectCleanDiagnostics(diagnostics);
});

test('prototype 20 opens local detail with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '20-urgent-alert-filter');
    const prototypeOrigin = new URL(page.url()).origin;
    await page.getByRole('button', { name: '查看并处置固定资产投资增长率连续回落' }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(/\/pages\/region\/alert-detail\?.*id=fixed-asset-investment/);
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 20 returns home with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '20-urgent-alert-filter');
    const prototypeOrigin = new URL(page.url()).origin;
    await page.getByRole('button', { name: '返回' }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(`${prototypeOrigin}/`);
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});
