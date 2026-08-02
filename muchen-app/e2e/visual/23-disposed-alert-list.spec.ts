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

const alertCases = [
  ['固定资产投资增长率连续回落', 'fixed-asset-investment', '查看处置进度'],
  ['招商资金到位率低于序时进度', 'investment-arrival', '查看并处置'],
  ['PM2.5月均浓度环比上升', 'pm25-monthly', '查看并处置'],
  ['12345热点诉求连续三日上升', 'hotline-appeals', '查看并处置'],
] as const;

test('prototype 23 request audit rejects app API root and allowlist lookalikes', () => {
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

test('prototype 23 disposed list matches the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2087 });
  await openPrototypeScene(page, '23-disposed-alert-list');

  await expect(page.locator('.disposed-alert-prototype-canvas')).toBeVisible();
  await expect(page.getByText('较处置前减少1条', { exact: true })).toBeVisible();
  await expect(
    page.getByText('紧急风险已转入处置，当前重点关注招商到位率与空气质量。', { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: '全部预警 31' })).toBeVisible();
  await expect(page.getByText('处理中', { exact: true })).toBeVisible();
  await expect(page.getByText('查看处置进度', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('23-disposed-alert-list.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '23-disposed-alert-list',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/23-数据预警-处置后列表.png'),
    actualPath: capturePath,
    referenceName: '23-数据预警-处置后列表.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 2087]);
  expect(result.actualSize).toEqual([853, 2087]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 23 all filter controls support Enter and Space on the same origin', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2087 });
  await openPrototypeScene(page, '23-disposed-alert-list');
  const prototypeOrigin = new URL(page.url()).origin;
  const tabCases = [
    ['全部预警 31', null],
    ['紧急 0', '已筛选“紧急”预警，共0条'],
    ['较高 5', '已筛选“较高”预警，共5条'],
    ['关注 26', '已筛选“关注”预警，共26条'],
  ] as const;

  for (const key of ['Enter', 'Space']) {
    for (const [accessibleName, summary] of tabCases) {
      await page.getByRole('button', { name: accessibleName }).focus();
      await page.keyboard.press(key);
      if (summary) {
        await expect(page.getByText(summary, { exact: true })).toBeVisible();
      } else {
        await expect(page.locator('.alert-overview-filter-note')).toHaveCount(0);
      }
      if (accessibleName === '紧急 0') {
        await expect(page.locator('.alert-overview-card')).toHaveCount(0);
      }
      expect(new URL(page.url()).origin).toBe(prototypeOrigin);
    }
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 23 static canvas controls preserve their intended filter levels', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2087 });

  const cases = [
    ['紧急 0', '已筛选“紧急”预警，共0条'],
    ['较高 5', '已筛选“较高”预警，共5条'],
    ['关注 26', '已筛选“关注”预警，共26条'],
  ] as const;

  for (const [accessibleName, summary] of cases) {
    await openPrototypeScene(page, '23-disposed-alert-list');
    await page.getByRole('button', { name: accessibleName }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText(summary, { exact: true })).toBeVisible();
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 23 every visible alert opens locally with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2087 });

  for (const key of ['Enter', 'Space']) {
    for (const [title, id, action] of alertCases) {
      await openPrototypeScene(page, '23-disposed-alert-list');
      const prototypeOrigin = new URL(page.url()).origin;
      await page.getByRole('button', { name: `${action}${title}` }).focus();
      await page.keyboard.press(key);
      await expect(page).toHaveURL(new RegExp(`/pages/region/alert-detail\\?.*id=${id}`));
      expect(new URL(page.url()).origin).toBe(prototypeOrigin);
    }
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 23 returns home with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2087 });

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '23-disposed-alert-list');
    const prototypeOrigin = new URL(page.url()).origin;
    await page.getByRole('button', { name: '返回' }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(`${prototypeOrigin}/`);
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});
