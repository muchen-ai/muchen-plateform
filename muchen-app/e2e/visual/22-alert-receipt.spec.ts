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

test('prototype 22 request audit rejects app API root and allowlist lookalikes', () => {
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

test('prototype 22 alert disposal receipt matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '22-alert-receipt');

  await expect(page.locator('.alert-receipt-prototype-canvas')).toBeVisible();
  await expect(page.getByText('已发起处置', { exact: true })).toBeVisible();
  await expect(page.getByText('预警已转交市发展改革委跟踪处理', { exact: true })).toBeVisible();
  await expect(page.getByText('预警指标', { exact: true })).toBeVisible();
  await expect(page.getByText('固定资产投资增长率', { exact: true })).toBeVisible();
  await expect(page.getByText('责任部门', { exact: true })).toBeVisible();
  await expect(page.getByText('市发展改革委', { exact: true })).toBeVisible();
  await expect(page.getByText('反馈时限', { exact: true })).toBeVisible();
  await expect(page.getByText('3个工作日', { exact: true })).toBeVisible();
  await expect(page.getByText('当前状态', { exact: true })).toBeVisible();
  await expect(page.getByText('处理中', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('22-alert-receipt.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '22-alert-receipt',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/22-预警处置回执.png'),
    actualPath: capturePath,
    referenceName: '22-预警处置回执.png',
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

test('prototype 22 renders validated own-string route values without backend traffic', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '22-alert-receipt');

  const route = new URL(page.url());
  route.searchParams.set('alertId', 'risk-industrial-added-value');
  route.searchParams.set('departmentId', 'industry');
  route.searchParams.set('status', 'done');
  route.searchParams.set('sentAt', '2026-07-28 09:15');
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  await expect(page.getByText('预警已转交市工信局跟踪处理', { exact: true })).toBeVisible();
  await expect(page.getByText('规上工业增加值增速', { exact: true })).toBeVisible();
  await expect(page.getByText('市工信局', { exact: true })).toBeVisible();
  await expect(page.getByText('已回执', { exact: true })).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});

test('prototype 22 navigates with keyboard only', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '22-alert-receipt');
  const prototypeOrigin = new URL(page.url()).origin;

  const continueButton = page.getByRole('button', { name: '继续问 AI' });
  await continueButton.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/ai-chat(?:\?|$)/);
  expect(new URL(page.url()).origin).toBe(prototypeOrigin);

  await openPrototypeScene(page, '22-alert-receipt');
  const alertsButton = page.getByRole('button', { name: '返回预警列表' });
  await alertsButton.focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/alerts(?:\?|$)/);
  expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  expectCleanDiagnostics(diagnostics);
});
