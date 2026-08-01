import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
  return (
    (pathname === '/app-api' || pathname.startsWith('/app-api/')) &&
    pathname !== '/app-api/member/user/get'
  );
};

const observeRuntime = (page) => {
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

test('prototype 12 backend allowlist matches the exact parsed pathname', () => {
  expect(isUnexpectedBackendRequest('http://127.0.0.1/app-api/member/user/get')).toBe(false);
  expect(isUnexpectedBackendRequest('http://127.0.0.1/app-api')).toBe(true);
  expect(isUnexpectedBackendRequest('http://127.0.0.1/app-api/member/user/get-shadow')).toBe(true);
  expect(isUnexpectedBackendRequest('http://127.0.0.1/app-api/member/user/get/child')).toBe(true);
  expect(isUnexpectedBackendRequest('http://127.0.0.1/app-apix/eco/announcement')).toBe(false);
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1/app-api/eco/announcement?redirect=/app-api/member/user/get',
    ),
  ).toBe(true);
  expect(
    isUnexpectedBackendRequest('http://127.0.0.1/external?redirect=/app-api/eco/announcement'),
  ).toBe(false);
});

test('prototype 12 reporting deadline announcement matches the approved reference', async ({
  page,
}, testInfo) => {
  const runtime = observeRuntime(page);

  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '12-reporting-deadline-notice');

  await expect(page.locator('.announcement-detail-prototype-canvas')).toBeVisible();
  await expect(page.getByRole('region', { name: '公告详情' })).toBeVisible();
  await expect(page.getByRole('button', { name: '查看我的任务' })).toBeVisible();

  const capturePath = testInfo.outputPath('12-announcement-detail.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });

  const result = await comparePrototypeImages({
    prototypeKey: '12-reporting-deadline-notice',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/12-公告详情-填报截止通知.png',
    ),
    actualPath: capturePath,
    referenceName: '12-公告详情-填报截止通知.png',
    consoleErrors: runtime.consoleErrors,
    unexpectedBackendRequests: runtime.unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 12 announcement returns and opens pending reporting tasks without backend calls', async ({
  page,
}) => {
  const runtime = observeRuntime(page);

  await page.setViewportSize({ width: 853, height: 1845 });
  await page.goto('/pages/region/messages?prototypeVisual=1');
  await openPrototypeScene(page, '12-reporting-deadline-notice');

  await page.getByRole('button', { name: '查看我的任务' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(
    /\/pages\/region\/reporting-tasks\?.*prototypeScene=pending/,
  );

  await page.goBack();
  await expect(page).toHaveURL(/\/pages\/region\/announcement-detail(?:\?|$)/);
  await page.locator('[aria-label="返回"]').focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/messages(?:\?|$)/);

  expect(runtime.consoleErrors).toEqual([]);
  expect(runtime.unexpectedBackendRequests).toEqual([]);
});
