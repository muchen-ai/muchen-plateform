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

test('prototype 16 reminder confirmation matches the approved reference', async ({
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
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '16-reminder-confirmation');

  await expect(page.locator('.report-reminder-prototype-canvas')).toBeVisible();
  await expect(page.getByText('发送催办', { exact: true })).toBeVisible();
  await expect(page.getByText('确认对象与通知渠道', { exact: true })).toBeVisible();
  await expect(page.getByText('催办对象', { exact: true })).toBeVisible();
  await expect(page.getByText('通知渠道', { exact: true })).toBeVisible();
  await expect(page.getByText('催办内容预览', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('checkbox', { name: '选择催办对象市住房城乡建设局' }),
  ).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('checkbox', { name: '选择通知渠道站内消息' })).toHaveAttribute(
    'aria-checked',
    'true',
  );

  const capturePath = testInfo.outputPath('16-report-reminder.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '16-report-reminder',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/16-催办确认.png'),
    actualPath: capturePath,
    referenceName: '16-催办确认.png',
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

test('prototype 16 updates reminder targets from keyboard selection', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '16-reminder-confirmation');

  const environment = page.getByRole('checkbox', {
    name: '选择催办对象市生态环境局',
  });
  await environment.focus();
  await environment.press('Space');
  await expect(environment).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('预计发送给 3 个部门 / 5 位责任人', { exact: true })).toBeVisible();

  const housing = page.getByRole('checkbox', {
    name: '选择催办对象市住房城乡建设局',
  });
  await housing.focus();
  await housing.press('Enter');
  await expect(housing).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByText('预计发送给 2 个部门 / 3 位责任人', { exact: true })).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});

test('prototype 16 exposes and recovers the no-channel validation state', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '16-reminder-confirmation');

  const validationButton = page.getByRole('button', {
    name: '查看未选择渠道校验状态',
  });
  await validationButton.focus();
  await validationButton.press('Enter');
  await expect(page.getByText('请至少选择一种通知方式', { exact: true })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: '选择通知渠道站内消息' })).toHaveAttribute(
    'aria-checked',
    'false',
  );

  const restoreButton = page.getByRole('button', { name: '恢复已选择渠道' });
  await restoreButton.focus();
  await restoreButton.press('Space');
  await expect(page.getByText('请至少选择一种通知方式', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('checkbox', { name: '选择通知渠道短信通知' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  expectCleanDiagnostics(diagnostics);
});

test('prototype 16 confirms locally and opens the success route from the keyboard', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '16-reminder-confirmation');

  const confirmButton = page.getByRole('button', { name: '确认发送催办' });
  await confirmButton.focus();
  await confirmButton.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/reminder-success(?:\?|$)/);

  const url = new URL(page.url());
  expect(url.searchParams.get('departmentIds')).toBe('housing,agriculture');
  expect(url.searchParams.get('channelIds')).toBe('in-app,sms');
  expect(url.searchParams.get('prototypeScene')).toBe('success');
  expectCleanDiagnostics(diagnostics);
});

test('prototype 17 starts invalid, restores channels, and returns with the keyboard', async ({
  page,
}) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '13-reporting-progress');
  const diagnostics = attachDiagnostics(page);
  await openPrototypeScene(page, '17-reminder-validation');

  await expect(page.getByText('请至少选择一种通知方式', { exact: true })).toBeVisible();
  const restoreButton = page.getByRole('button', { name: '恢复已选择渠道' });
  await restoreButton.focus();
  await restoreButton.press('Enter');
  await expect(page.getByText('请至少选择一种通知方式', { exact: true })).toHaveCount(0);

  const backButton = page.getByRole('button', { name: '返回' });
  await backButton.focus();
  await backButton.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/reporting-progress(?:\?|$)/);
  expectCleanDiagnostics(diagnostics);
});
