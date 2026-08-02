import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const frameworkApiAllowlist = new Set(['/app-api/member/user/get']);
const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
  const isAppApiPath = pathname === '/app-api' || pathname.startsWith('/app-api/');
  return isAppApiPath && !frameworkApiAllowlist.has(pathname);
};

const attachDiagnostics = (page) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  page.on('request', (request) => {
    if (isUnexpectedBackendRequest(request.url())) {
      unexpectedBackendRequests.push(request.url());
    }
  });

  return { consoleErrors, unexpectedBackendRequests };
};

test('prototype 31 request audit rejects app API root and lookalikes', () => {
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api')).toBe(true);
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get')).toBe(false);
  expect(
    isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get?next=/app-api/eco'),
  ).toBe(false);
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get-shadow')).toBe(
    true,
  );
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get/child')).toBe(
    true,
  );
  expect(
    isUnexpectedBackendRequest('http://localhost:18300/public?next=/app-api/member/user/get'),
  ).toBe(false);
});

test('prototype 31 message center matches the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);

  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '31-message-center');

  await expect(page.locator('.message-center-prototype-canvas')).toBeVisible();
  await expect(page.getByText('消息中心', { exact: true })).toBeVisible();
  await expect(page.getByText('3条未读消息', { exact: true })).toBeVisible();
  await expect(page.getByText('填报提醒', { exact: true })).toBeVisible();
  await expect(page.getByText('口径更新', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('31-message-center.png');
  await page.screenshot({
    path: capturePath,
    fullPage: false,
    animations: 'disabled',
  });

  const result = await comparePrototypeImages({
    prototypeKey: '31-message-center',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/31-消息中心.png'),
    actualPath: capturePath,
    referenceName: '31-消息中心.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.maxDiffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 31 message filters and reporting notice entry are interactive', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);

  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '31-message-center');

  await page.getByRole('tab', { name: '预警' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('预警通知', { exact: true })).toBeVisible();
  await expect(page.getByText('填报提醒', { exact: true })).toHaveCount(0);

  await page.getByRole('tab', { name: '全部' }).focus();
  await page.keyboard.press('Space');
  await page.getByRole('button', { name: '查看填报提醒' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/message-detail/);
  expect(diagnostics.consoleErrors).toEqual([]);
  expect(diagnostics.unexpectedBackendRequests).toEqual([]);
});

test('prototype 31 opens the alert entry using the existing alert route contract', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '31-message-center');

  await page.getByRole('tab', { name: '预警' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: '查看预警通知' }).focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/alert-detail/);
  expect(diagnostics.consoleErrors).toEqual([]);
  expect(diagnostics.unexpectedBackendRequests).toEqual([]);
});

test('prototype 31 keeps ordinary message center visits on the dynamic page', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '31-message-center');

  const route = new URL(page.url());
  route.searchParams.set('prototypeScene', 'other-message-center');
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  await expect(page.locator('.message-center-prototype-canvas')).toHaveCount(0);
  await expect(page.locator('.message-center-page')).toBeVisible();
  expect(diagnostics.consoleErrors).toEqual([]);
  expect(diagnostics.unexpectedBackendRequests).toEqual([]);
});
