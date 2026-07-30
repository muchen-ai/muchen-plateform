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

test('prototype 14 department reporting detail matches the approved reference', async ({
  page,
}, testInfo) => {
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1:18300/app-api/member/user/get?next=/app-api/private',
    ),
  ).toBe(false);
  [
    'http://127.0.0.1:18300/app-api',
    'http://127.0.0.1:18300/app-api/member/user/get-shadow',
    'http://127.0.0.1:18300/app-api/member/user/get/child',
    'http://127.0.0.1:18300/app-api/private?next=/app-api/member/user/get',
  ].forEach((url) => expect(isUnexpectedBackendRequest(url)).toBe(true));
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1:18300/public?next=/app-api/member/user/get-shadow',
    ),
  ).toBe(false);

  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1953 });
  await openPrototypeScene(page, '14-department-reporting-detail');

  await expect(page.getByText('市住房城乡建设局', { exact: true })).toBeVisible();
  await expect(page.getByText('部门填报详情', { exact: true })).toBeVisible();
  await expect(page.getByText('责任人：李老师', { exact: true })).toBeVisible();
  await expect(page.locator('.department-reporting-task')).toHaveCount(4);
  await expect(page.getByText('商品房销售面积', { exact: true })).toBeVisible();
  await expect(page.getByText('保障性住房开工套数', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('14-reporting-department.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '14-reporting-department',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/14-部门填报详情.png',
    ),
    actualPath: capturePath,
    referenceName: '14-部门填报详情.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 1953]);
  expect(result.actualSize).toEqual([853, 1953]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('prototype 14 filters tasks with keyboard-accessible controls', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1953 });
  await openPrototypeScene(page, '14-department-reporting-detail');

  const overdueFilter = page.getByRole('button', { name: '筛选逾期任务' });
  await overdueFilter.focus();
  await overdueFilter.press('Space');
  await expect(overdueFilter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.department-reporting-task')).toHaveCount(2);
  await expect(page.getByText('商品房销售面积', { exact: true })).toHaveCount(0);
  await expect(page.getByText('已筛选2项逾期任务', { exact: true })).toBeVisible();

  const allFilter = page.getByRole('button', { name: '筛选全部任务' });
  await allFilter.focus();
  await allFilter.press('Enter');
  await expect(page.locator('.department-reporting-task')).toHaveCount(4);
  expectCleanDiagnostics(diagnostics);
});

test('prototype 14 selects tasks and opens batch reminders from the keyboard', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1953 });
  await openPrototypeScene(page, '14-department-reporting-detail');

  const selector = page.getByRole('checkbox', { name: '选择商品房销售面积' });
  await selector.focus();
  await selector.press('Space');
  await expect(selector).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('已选择1项任务', { exact: true })).toBeVisible();

  const reminderButton = page.getByRole('button', { name: '批量选择并催办' });
  await reminderButton.focus();
  await reminderButton.press('Enter');
  await expect(page).toHaveURL(
    /\/pages\/region\/report-reminder\?.*taskIds=housing-sales-area.*prototypeScene=complete/,
  );
  expectCleanDiagnostics(diagnostics);
});

test('prototype 14 opens reporting forms and contact feedback from the keyboard', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1953 });
  await openPrototypeScene(page, '14-department-reporting-detail');

  const contactButton = page.getByRole('button', { name: '联系责任人' });
  await contactButton.focus();
  await contactButton.press('Enter');
  await expect(contactButton).toContainText('已复制');

  const taskButton = page.getByRole('button', { name: '进入商品房销售面积填报' });
  await taskButton.focus();
  await taskButton.press('Space');
  await expect(page).toHaveURL(
    /\/pages\/region\/reporting-form\?.*taskId=housing-sales-area.*prototypeScene=empty/,
  );
  expectCleanDiagnostics(diagnostics);
});

test('prototype 14 supports overdue route state and returns to the previous page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 853, height: 1953 });
  await openPrototypeScene(page, '13-reporting-progress');
  const diagnostics = attachDiagnostics(page);
  await openPrototypeScene(page, '15-overdue-reporting-filter');

  await expect(
    page.getByRole('button', { name: '筛选逾期任务' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.department-reporting-task')).toHaveCount(2);

  const backButton = page.getByRole('button', { name: '返回' });
  await backButton.focus();
  await backButton.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/reporting-progress(?:\?|$)/);
  expectCleanDiagnostics(diagnostics);
});
