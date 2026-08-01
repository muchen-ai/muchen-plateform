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

test('prototype 18 request audit rejects app API root and allowlist lookalikes', () => {
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api')).toBe(true);
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api/member/user/get-shadow')).toBe(
    true,
  );
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api/member/user/get/child')).toBe(
    true,
  );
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

test('prototype 18 reminder success matches the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '18-reminder-success');

  await expect(page.locator('.reminder-success-prototype-canvas')).toBeVisible();
  await expect(page.getByText('催办已发送', { exact: true })).toBeVisible();
  await expect(page.getByText('通知已发送至相关部门责任人', { exact: true })).toBeVisible();
  await expect(page.getByText('返回填报进度', { exact: true })).toBeVisible();
  await expect(page.getByText('继续催办其他部门', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('18-reminder-success.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '18-reminder-success',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/18-催办成功.png'),
    actualPath: capturePath,
    referenceName: '18-催办成功.png',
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

test('prototype 18 renders validated own-string route values without backend traffic', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '18-reminder-success');

  const route = new URL(page.url());
  route.searchParams.set('departmentIds', 'environment');
  route.searchParams.set('channelIds', 'sms');
  route.searchParams.set('sentAt', '2026-07-28 09:15');
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  await expect(page.getByText('1个', { exact: true })).toBeVisible();
  await expect(page.getByText('1人', { exact: true })).toBeVisible();
  await expect(page.getByText('短信', { exact: true })).toBeVisible();
  await expect(page.getByText('2026-07-28 09:15', { exact: true })).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});

test('prototype 18 navigates with keyboard only', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '18-reminder-success');
  const prototypeOrigin = new URL(page.url()).origin;

  const continueButton = page.getByRole('button', { name: '继续催办其他部门' });
  await continueButton.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/report-reminder(?:\?|$)/);
  expect(new URL(page.url()).origin).toBe(prototypeOrigin);

  await openPrototypeScene(page, '18-reminder-success');
  const progressButton = page.getByRole('button', { name: '返回填报进度' });
  await progressButton.focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/reporting-progress(?:\?|$)/);
  expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  expectCleanDiagnostics(diagnostics);
});
