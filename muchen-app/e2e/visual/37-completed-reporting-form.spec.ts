import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const allowedAppApiPath = '/app-api/member/user/get';

const isUnexpectedAppApiRequest = (requestUrl: string) => {
  const { pathname } = new URL(requestUrl);
  const isAppApiRequest = pathname === '/app-api' || pathname.startsWith('/app-api/');

  return isAppApiRequest && pathname !== allowedAppApiPath;
};

const captureClientFailures = (
  page: Page,
  consoleErrors: string[],
  unexpectedBackendRequests: string[],
) => {
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  page.on('request', (request) => {
    if (isUnexpectedAppApiRequest(request.url())) {
      unexpectedBackendRequests.push(request.url());
    }
  });
};

test('completed reporting request audit only allows the exact current-user pathname', () => {
  expect(isUnexpectedAppApiRequest('http://localhost/app-api/member/user/get')).toBe(false);
  expect(
    isUnexpectedAppApiRequest('http://localhost/app-api/member/user/get?cacheBust=1'),
  ).toBe(false);
  expect(isUnexpectedAppApiRequest('http://localhost/app-api')).toBe(true);
  expect(isUnexpectedAppApiRequest('http://localhost/app-api/member/user/get-shadow')).toBe(true);
  expect(isUnexpectedAppApiRequest('http://localhost/app-api/member/user/get/shadow')).toBe(true);
  expect(
    isUnexpectedAppApiRequest(
      'http://localhost/app-api/eco/overview?next=/app-api/member/user/get',
    ),
  ).toBe(true);
});

test('prototype 37 completed reporting form matches the approved reference', async ({
  page,
}, testInfo) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];
  captureClientFailures(page, consoleErrors, unexpectedBackendRequests);

  await page.setViewportSize({ width: 853, height: 2310 });
  await openPrototypeScene(page, '37-completed-manual-report');

  await expect(page.getByText('校验通过', { exact: true })).toBeVisible();
  await expect(page.locator('.reporting-form-input input').nth(0)).toHaveValue('85640');
  await expect(page.locator('.reporting-form-input input').nth(1)).toHaveValue('8.4');
  await expect(page.locator('.reporting-form-picker').nth(0)).toContainText('2026年上半年');
  await expect(page.locator('.reporting-form-picker').nth(1)).toContainText('工业投资统计月报');
  await expect(page.locator('.reporting-form-textarea textarea')).toHaveValue(
    '已完成内部核验，数据与统计月报一致。',
  );
  await expect(
    page.getByText('格式校验通过：数值、周期、来源均已填写', { exact: true }),
  ).toBeVisible();

  const capturePath = testInfo.outputPath('37-completed-reporting-form.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '37-completed-reporting-form',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/37-指标填报-手工填写完成.png',
    ),
    actualPath: capturePath,
    referenceName: '37-指标填报-手工填写完成.png',
    consoleErrors,
    unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 2310]);
  expect(result.actualSize).toEqual([853, 2310]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('completed reporting form saves locally and submits into the success flow', async ({ page }) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];
  captureClientFailures(page, consoleErrors, unexpectedBackendRequests);

  await page.setViewportSize({ width: 853, height: 2310 });
  await openPrototypeScene(page, '37-completed-manual-report');

  const draftButton = page.locator('.reporting-form-action--draft');
  await draftButton.focus();
  await expect(draftButton).toBeFocused();
  await draftButton.press('Enter');
  await expect(page.getByText('草稿已保存', { exact: true })).toBeVisible();

  const currentValueInput = page.locator('.reporting-form-input input').first();
  await currentValueInput.fill('');
  await expect(currentValueInput).toHaveValue('');
  await currentValueInput.press('Tab');
  const currentValueError = page.getByText('请输入本期数值', { exact: true });
  await page.locator('.reporting-form-submit').click();
  await expect(currentValueError).toBeVisible();
  await expect(page).toHaveURL(/prototypeScene=manual-complete/);

  await currentValueInput.fill('85640');
  await expect(currentValueInput).toHaveValue('85640');
  await currentValueInput.press('Tab');
  await expect(currentValueError).toBeHidden();

  const submitButton = page.locator('.reporting-form-submit');
  await submitButton.focus();
  await expect(submitButton).toBeFocused();
  await submitButton.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/report-success\?.*prototypeScene=success/);
  await expect(page.getByRole('heading', { name: '提交成功', exact: true })).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});
