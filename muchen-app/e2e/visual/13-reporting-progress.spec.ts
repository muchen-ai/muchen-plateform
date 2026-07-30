import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const frameworkApiAllowlist = new Set(['/app-api/member/user/get']);
const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
  const isAppApiRequest =
    pathname === '/app-api' || pathname.startsWith('/app-api/');
  return isAppApiRequest && !frameworkApiAllowlist.has(pathname);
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

test('prototype 13 request audit rejects app API root and allowlist lookalikes', () => {
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api')).toBe(true);
  expect(
    isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get-evil'),
  ).toBe(true);
  expect(
    isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get/child'),
  ).toBe(true);
  expect(
    isUnexpectedBackendRequest(
      'http://localhost:18300/app-api/member/user/get?next=%2Fapp-api%2Feco',
    ),
  ).toBe(false);
  expect(
    isUnexpectedBackendRequest('http://localhost:18300/safe?next=%2Fapp-api%2Feco'),
  ).toBe(false);
  expect(
    isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get'),
  ).toBe(false);
});

test('prototype 13 reporting progress matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = attachDiagnostics(page);

  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '13-reporting-progress');

  await expect(page.getByText('填报进度', { exact: true })).toBeVisible();
  await expect(page.getByText('2026年7月重点指标上报', { exact: true })).toBeVisible();
  await expect(page.getByText('76%', { exact: true })).toBeVisible();
  await expect(page.getByText('总体完成率', { exact: true })).toBeVisible();
  await expect(page.locator('.reporting-progress-department')).toHaveCount(5);

  const capturePath = testInfo.outputPath('13-reporting-progress.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '13-reporting-progress',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/13-填报进度总览.png',
    ),
    actualPath: capturePath,
    referenceName: '13-填报进度总览.png',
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

test('prototype 13 filters abnormal departments locally', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '13-reporting-progress');

  const filterButton = page.getByRole('button', { name: '筛选部门' });
  await filterButton.focus();
  await page.keyboard.press('Enter');
  await expect(filterButton).toContainText('仅看异常');
  await expect(page.locator('.reporting-progress-department')).toHaveCount(4);
  await expect(page.getByText('市统计局', { exact: true })).toHaveCount(0);

  await filterButton.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('.reporting-progress-department')).toHaveCount(5);
  expectCleanDiagnostics(diagnostics);
});

test('prototype 13 opens a department reporting detail', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '13-reporting-progress');

  await page.getByRole('button', { name: '查看市财政局填报详情' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(
    /\/pages\/region\/reporting-department\?.*departmentId=finance.*prototypeScene=all-tasks/,
  );
  expectCleanDiagnostics(diagnostics);
});

test('prototype 13 opens batch reminders and my reports', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '13-reporting-progress');

  await page.getByRole('button', { name: '批量催办' }).focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(
    /\/pages\/region\/report-reminder\?.*prototypeScene=complete/,
  );

  await openPrototypeScene(page, '13-reporting-progress');
  await page.getByRole('button', { name: '查看我的填报' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(
    /\/pages\/region\/reporting-tasks\?.*prototypeScene=pending/,
  );
  expectCleanDiagnostics(diagnostics);
});

test('prototype 13 back button returns to the prior app page', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '02-data-by-sector');
  const diagnostics = attachDiagnostics(page);
  await openPrototypeScene(page, '13-reporting-progress');

  await page.getByRole('button', { name: '返回' }).focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/indicators/);
  expectCleanDiagnostics(diagnostics);
});
