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

test('prototype 15 request audit rejects app API root and allowlist lookalikes', () => {
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api')).toBe(true);
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get-shadow')).toBe(
    true,
  );
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get/child')).toBe(
    true,
  );
  expect(
    isUnexpectedBackendRequest(
      'http://localhost:18300/app-api/private?next=%2Fapp-api%2Fmember%2Fuser%2Fget',
    ),
  ).toBe(true);
  expect(
    isUnexpectedBackendRequest(
      'http://localhost:18300/app-api/member/user/get?next=%2Fapp-api%2Fprivate',
    ),
  ).toBe(false);
  expect(
    isUnexpectedBackendRequest(
      'http://localhost:18300/public?next=%2Fapp-api%2Fmember%2Fuser%2Fget-shadow',
    ),
  ).toBe(false);
});

test('prototype 15 overdue reporting filter matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '15-overdue-reporting-filter');

  await expect(page.getByText('市住房城乡建设局', { exact: true })).toBeVisible();
  await expect(page.getByText('部门填报详情', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '筛选逾期任务' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.department-reporting-task')).toHaveCount(2);
  await expect(page.getByText('城市更新项目投资额', { exact: true })).toBeVisible();
  await expect(page.getByText('保障性住房开工套数', { exact: true })).toBeVisible();
  await expect(page.getByText('商品房销售面积', { exact: true })).toHaveCount(0);
  await expect(page.getByText('已筛选2项逾期任务', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('15-overdue-reporting-filter.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '15-overdue-reporting-filter',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/15-部门填报详情-逾期筛选.png',
    ),
    actualPath: capturePath,
    referenceName: '15-部门填报详情-逾期筛选.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0.0285,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.0285);
  expect(result.finalResult).toBe('passed');
});

test('prototype 15 switches between overdue and all tasks from the keyboard', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '15-overdue-reporting-filter');

  const allFilter = page.getByRole('button', { name: '筛选全部任务' });
  await allFilter.focus();
  await page.keyboard.press('Enter');
  await expect(allFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.department-reporting-task')).toHaveCount(4);
  await expect(page.getByText('商品房销售面积', { exact: true })).toBeVisible();

  const overdueFilter = page.getByRole('button', { name: '筛选逾期任务' });
  await overdueFilter.focus();
  await page.keyboard.press('Space');
  await expect(overdueFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.department-reporting-task')).toHaveCount(2);
  await expect(page.getByText('已筛选2项逾期任务', { exact: true })).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});

test('prototype 15 selects an overdue task and opens batch reminders from the keyboard', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '15-overdue-reporting-filter');

  const selector = page.getByRole('checkbox', { name: '选择城市更新项目投资额' });
  await selector.focus();
  await page.keyboard.press('Space');
  await expect(selector).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('已选择1项任务', { exact: true })).toBeVisible();

  const reminderButton = page.getByRole('button', { name: '批量选择并催办' });
  await reminderButton.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(
    /\/pages\/region\/report-reminder\?.*taskIds=urban-renewal-investment.*prototypeScene=complete/,
  );
  expectCleanDiagnostics(diagnostics);
});

test('prototype 15 opens an overdue reporting form from the keyboard', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '15-overdue-reporting-filter');

  const reportingButton = page.getByRole('button', {
    name: '进入城市更新项目投资额填报',
  });
  await reportingButton.focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(
    /\/pages\/region\/reporting-form\?.*taskId=urban-renewal-investment.*prototypeScene=empty/,
  );
  expectCleanDiagnostics(diagnostics);
});

test('prototype 15 back button returns to the prior reporting overview', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '13-reporting-progress');
  const diagnostics = attachDiagnostics(page);
  await openPrototypeScene(page, '15-overdue-reporting-filter');

  const backButton = page.getByRole('button', { name: '返回' });
  await backButton.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/reporting-progress(?:\?|$)/);
  expectCleanDiagnostics(diagnostics);
});
