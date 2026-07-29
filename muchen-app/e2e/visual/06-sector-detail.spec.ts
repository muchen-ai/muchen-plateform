import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const FRAMEWORK_USER_PATHNAME = '/app-api/member/user/get';

const isUnexpectedBackendRequest = (url: string) => {
  const { pathname } = new URL(url);
  return pathname.includes('/app-api/') && pathname !== FRAMEWORK_USER_PATHNAME;
};

const collectRuntimeFailures = (page) => {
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

test('prototype 06 only allowlists the exact framework user pathname', () => {
  const cases = [
    {
      url: 'https://prototype.test/app-api/member/user/get',
      unexpected: false,
    },
    {
      url: 'https://prototype.test/app-api/member/user/get?scope=profile',
      unexpected: false,
    },
    {
      url: 'https://prototype.test/app-api/member/user/get-shadow',
      unexpected: true,
    },
    {
      url: 'https://prototype.test/app-api/member/user/get/profile',
      unexpected: true,
    },
    {
      url: 'https://prototype.test/app-api/member/user/query?endpoint=/app-api/member/user/get',
      unexpected: true,
    },
  ];

  cases.forEach(({ url, unexpected }) => {
    expect(isUnexpectedBackendRequest(url), url).toBe(unexpected);
  });
});

test('prototype 06 sector detail matches the approved reference', async ({ page }, testInfo) => {
  const { consoleErrors, unexpectedBackendRequests } = collectRuntimeFailures(page);

  await page.setViewportSize({ width: 853, height: 2280 });
  await openPrototypeScene(page, '06-sector-detail');

  await expect(page.getByText('经济运行', { exact: true })).toBeVisible();
  await expect(page.getByText('46条责任项 · 8个责任部门', { exact: true })).toBeVisible();
  await expect(page.getByText('经济运行延续稳中向好态势', { exact: true })).toBeVisible();
  await expect(page.getByText('GDP增速', { exact: true })).toBeVisible();
  await expect(page.getByText('关键指标趋势', { exact: true })).toBeVisible();
  await expect(page.getByText('地区生产总值', { exact: true })).toBeVisible();
  await expect(page.getByText('居民消费价格指数', { exact: true })).toBeVisible();
  await expect(page.locator('.sector-trend__canvas')).toHaveCount(1);
  await expect(page.locator('.sector-indicator-row')).toHaveCount(5);

  const capturePath = testInfo.outputPath('06-sector-detail.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '06-sector-detail',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/06-板块详情-经济态势.png'),
    actualPath: capturePath,
    referenceName: '06-板块详情-经济态势.png',
    consoleErrors,
    unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 2280]);
  expect(result.actualSize).toEqual([853, 2280]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('prototype 06 gives bounded local feedback from indicator actions', async ({ page }) => {
  const { consoleErrors, unexpectedBackendRequests } = collectRuntimeFailures(page);

  await page.setViewportSize({ width: 853, height: 2280 });
  await openPrototypeScene(page, '06-sector-detail');

  await page.getByRole('button', { name: '全部指标' }).click();
  await expect(page.getByText('已展示全部指标', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '查看地区生产总值' }).click();
  await expect(page.getByText('地区生产总值为演示指标', { exact: true })).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});
