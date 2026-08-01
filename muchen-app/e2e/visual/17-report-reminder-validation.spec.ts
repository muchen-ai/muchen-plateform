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

test('prototype 17 request audit rejects app API root and allowlist lookalikes', () => {
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api')).toBe(true);
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get-shadow')).toBe(
    true,
  );
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get/child')).toBe(
    true,
  );
  expect(
    isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get?next=/app-api/eco'),
  ).toBe(false);
  expect(
    isUnexpectedBackendRequest('http://localhost:18300/public?next=/app-api/member/user/get'),
  ).toBe(false);
});

test('prototype 17 reminder validation matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '17-reminder-validation');

  await expect(page.locator('.report-reminder-validation-prototype-canvas')).toBeVisible();
  await expect(page.getByText('发送催办', { exact: true })).toBeVisible();
  await expect(page.getByText('请至少选择一种通知方式', { exact: true })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: '选择通知渠道站内消息' })).toHaveAttribute(
    'aria-checked',
    'false',
  );
  await expect(page.getByRole('button', { name: '恢复已选择渠道' })).toBeVisible();

  const capturePath = testInfo.outputPath('17-report-reminder-validation.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '17-report-reminder-validation',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/17-催办确认-校验提示.png'),
    actualPath: capturePath,
    referenceName: '17-催办确认-校验提示.png',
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

test('prototype 17 restores channels and returns with keyboard only', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '13-reporting-progress');
  const diagnostics = attachDiagnostics(page);
  await openPrototypeScene(page, '17-reminder-validation');

  const confirmButton = page.getByRole('button', { name: '确认发送催办' });
  await confirmButton.focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/report-reminder\?.*prototypeScene=validation/);
  await expect(page.getByText('请至少选择一种通知方式', { exact: true })).toBeVisible();

  const restoreButton = page.getByRole('button', { name: '恢复已选择渠道' });
  await restoreButton.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('请至少选择一种通知方式', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('checkbox', { name: '选择通知渠道短信通知' })).toHaveAttribute(
    'aria-checked',
    'true',
  );

  const backButton = page.getByRole('button', { name: '返回' });
  await backButton.focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/reporting-progress(?:\?|$)/);
  expectCleanDiagnostics(diagnostics);
});
