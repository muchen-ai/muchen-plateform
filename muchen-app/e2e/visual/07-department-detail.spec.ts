import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const FRAMEWORK_USER_PATHNAME = '/app-api/member/user/get';

const isUnexpectedBackendRequest = (url: string) => {
  const { pathname } = new URL(url);
  const isAppApiPath = pathname === '/app-api' || pathname.startsWith('/app-api/');
  return isAppApiPath && pathname !== FRAMEWORK_USER_PATHNAME;
};

const collectRuntimeFailures = (page) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('request', (request) => {
    if (isUnexpectedBackendRequest(request.url())) {
      unexpectedBackendRequests.push(request.url());
    }
  });

  return { consoleErrors, pageErrors, unexpectedBackendRequests };
};

test('prototype 07 only allowlists the exact framework user pathname', () => {
  const cases = [
    ['https://prototype.test/app-api/member/user/get', false],
    ['https://prototype.test/app-api/member/user/get?scope=profile', false],
    ['https://prototype.test/app-api/member/user/get-shadow', true],
    ['https://prototype.test/app-api/member/user/get/profile', true],
    ['https://prototype.test/app-api', true],
    ['https://prototype.test/app-api/member/user/get?next=/app-api/private', false],
    ['https://prototype.test/public?next=/app-api/member/user/get', false],
    ['https://prototype.test/app-api/private?next=/app-api/member/user/get', true],
    ['https://prototype.test/app-api/eco/mobile/departments', true],
  ] as const;

  cases.forEach(([url, unexpected]) => {
    expect(isUnexpectedBackendRequest(url), url).toBe(unexpected);
  });
});

test('prototype 07 statistics department matches the approved reference', async ({
  page,
}, testInfo) => {
  const { consoleErrors, pageErrors, unexpectedBackendRequests } =
    collectRuntimeFailures(page);

  await page.setViewportSize({ width: 853, height: 1935 });
  await openPrototypeScene(page, '07-statistics-department');

  await expect(page.locator('.department-detail-prototype-canvas__image')).toBeVisible();
  await expect(page.getByRole('region', { name: '市统计局部门详情' })).toBeAttached();
  await expect(page.getByRole('button', { name: '订阅更新' })).toBeVisible();
  await expect(page.getByRole('button', { name: /查看.+/ })).toHaveCount(9);

  const firstCategoryBox = await page
    .getByRole('button', { name: '查看宏观经济' })
    .boundingBox();
  const firstUpdateBox = await page
    .getByRole('button', { name: '查看地区生产总值' })
    .boundingBox();
  expect(firstCategoryBox?.y).toBeGreaterThan(660);
  expect(firstCategoryBox?.y).toBeLessThan(675);
  expect(firstUpdateBox?.y).toBeGreaterThan(1035);
  expect(firstUpdateBox?.y).toBeLessThan(1050);

  const capturePath = testInfo.outputPath('07-statistics-department.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '07-statistics-department',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/07-部门详情-市统计局.png',
    ),
    actualPath: capturePath,
    referenceName: '07-部门详情-市统计局.png',
    consoleErrors: [...consoleErrors, ...pageErrors],
    unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 1935]);
  expect(result.actualSize).toEqual([853, 1935]);
  expect(result.consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('prototype 07 supports category and update entry without backend traffic', async ({
  page,
}) => {
  const { consoleErrors, pageErrors, unexpectedBackendRequests } =
    collectRuntimeFailures(page);

  await page.setViewportSize({ width: 853, height: 1935 });
  await openPrototypeScene(page, '07-statistics-department');

  await page.evaluate(() => {
    const browserWindow = window as typeof window & {
      __page07ToastCalls?: string[];
      uni?: { showToast: (options: { title?: string }) => unknown };
    };
    const showToast = browserWindow.uni?.showToast;
    browserWindow.__page07ToastCalls = [];
    if (showToast && browserWindow.uni) {
      browserWindow.uni.showToast = (options) => {
        browserWindow.__page07ToastCalls?.push(options.title || '');
        return showToast(options);
      };
    }
  });

  const subscribeButton = page.getByRole('button', { name: '订阅更新' });
  await subscribeButton.focus();
  await page.keyboard.press('Enter');
  await expect
    .poll(() => page.evaluate(() => window.__page07ToastCalls?.length))
    .toBe(1);
  await page.keyboard.press('Space');
  await expect
    .poll(() => page.evaluate(() => window.__page07ToastCalls?.length))
    .toBe(2);

  await page.getByRole('button', { name: '查看宏观经济' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('宏观经济包含12项责任指标', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '查看地区生产总值' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByText('地区生产总值为演示指标', { exact: true })).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});

test('prototype 07 back control returns to the previous page', async ({ page }) => {
  const { consoleErrors, pageErrors, unexpectedBackendRequests } =
    collectRuntimeFailures(page);

  await page.setViewportSize({ width: 853, height: 1935 });
  await openPrototypeScene(page, '07-statistics-department');
  await page.goto('/pages/region/departments?prototypeVisual=1');
  await page.goto(
    '/pages/region/department-detail?prototypeScene=statistics-bureau&prototypeVisual=1',
  );

  await page.getByRole('button', { name: '返回' }).focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/departments/);

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});
