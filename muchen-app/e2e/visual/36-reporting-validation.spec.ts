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

test('request audit allows only the exact current-user pathname', () => {
  expect(isUnexpectedAppApiRequest('http://localhost/app-api/member/user/get')).toBe(false);
  expect(
    isUnexpectedAppApiRequest('http://localhost/app-api/member/user/get?cacheBust=1'),
  ).toBe(false);
  expect(isUnexpectedAppApiRequest('http://localhost/app-api/member/user/get-shadow')).toBe(true);
  expect(isUnexpectedAppApiRequest('http://localhost/app-api/member/user/get/shadow')).toBe(true);
  expect(
    isUnexpectedAppApiRequest(
      'http://localhost/app-api/eco/overview?next=/app-api/member/user/get',
    ),
  ).toBe(true);
});

test('prototype 36 reporting validation matches the approved reference', async ({
  page,
}, testInfo) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];

  captureClientFailures(page, consoleErrors, unexpectedBackendRequests);

  await page.setViewportSize({ width: 853, height: 2416 });
  await openPrototypeScene(page, '36-reporting-validation');

  await expect(page.locator('.reporting-validation-prototype-canvas')).toBeVisible();
  await expect(page.getByText('请输入本期数值', { exact: true })).toBeVisible();
  await expect(page.getByText('请选择统计周期', { exact: true })).toBeVisible();
  await expect(page.getByText('请选择数据来源', { exact: true })).toBeVisible();
  await expect(
    page.locator('.reporting-validation-prototype-canvas__hit--example'),
  ).toBeVisible();

  const capturePath = testInfo.outputPath('36-reporting-validation.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '36-reporting-validation',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/36-指标填报-校验失败.png',
    ),
    actualPath: capturePath,
    referenceName: '36-指标填报-校验失败.png',
    consoleErrors,
    unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 2416]);
  expect(result.actualSize).toEqual([853, 2416]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.maxDiffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('empty reporting form validates locally and clears errors as required fields are filled', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];
  captureClientFailures(page, consoleErrors, unexpectedBackendRequests);

  await page.setViewportSize({ width: 853, height: 2416 });
  await page.goto('/pages/region/reporting-form?prototypeScene=empty');

  const fieldErrors = page.locator('.reporting-form-field-error');
  const currentValueError = fieldErrors.filter({ hasText: '请输入本期数值' });
  const periodError = fieldErrors.filter({ hasText: '请选择统计周期' });
  const sourceError = fieldErrors.filter({ hasText: '请选择数据来源' });

  await page.locator('.reporting-form-submit').click();
  await expect(page.locator('.reporting-form-control--invalid')).toHaveCount(3);
  await expect(currentValueError).toBeVisible();
  await expect(periodError).toBeVisible();
  await expect(sourceError).toBeVisible();

  const numericInputs = page.locator('.reporting-form-input input');
  await numericInputs.first().fill('138.6');
  await expect(fieldErrors).toHaveCount(2);
  await expect(currentValueError).toHaveCount(0);
  await expect(periodError).toBeVisible();
  await expect(sourceError).toBeVisible();

  await numericInputs.first().fill('   ');
  await expect(fieldErrors).toHaveCount(3);
  await expect(currentValueError).toBeVisible();

  await numericInputs.first().fill('138.6');
  await expect(fieldErrors).toHaveCount(2);

  await page.locator('.reporting-form-picker').first().click();
  await page.getByText('2026年6月', { exact: true }).last().click();
  await expect(fieldErrors).toHaveCount(1);
  await expect(periodError).toHaveCount(0);
  await expect(sourceError).toBeVisible();

  await page.locator('.reporting-form-picker').nth(1).click();
  await page.getByText('部门统计报表', { exact: true }).last().click();
  await expect(page.locator('.reporting-form-control--invalid')).toHaveCount(0);
  await expect(fieldErrors).toHaveCount(0);

  await numericInputs.first().fill('');
  await expect(fieldErrors).toHaveCount(1);
  await expect(currentValueError).toBeVisible();

  const backEntry = page.locator('.reporting-form-header__back');
  const uploadEntry = page.locator('.reporting-form-upload');
  const exampleEntry = page.locator('.reporting-form-example');
  await expect(backEntry).toHaveAttribute('tabindex', '0');
  await expect(uploadEntry).toHaveAttribute('tabindex', '0');
  await expect(exampleEntry).toHaveAttribute('tabindex', '0');

  await exampleEntry.click();
  await expect(fieldErrors).toHaveCount(0);
  await expect(numericInputs.nth(0)).toHaveValue('138.6');
  await expect(numericInputs.nth(1)).toHaveValue('6.8');
  await expect(page.locator('.reporting-form-picker').nth(0)).toContainText('2026年6月');
  await expect(page.locator('.reporting-form-picker').nth(1)).toContainText('部门统计报表');
  await expect(page.locator('.reporting-form-textarea textarea')).toHaveValue('数据经部门复核。');

  await page.locator('.reporting-form-submit').click();
  await expect(page.getByText('演示环境暂未接入正式提交', { exact: true })).toBeVisible();
  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});

test('reporting form auxiliary entries support H5 keyboard activation', async ({ page }) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];
  captureClientFailures(page, consoleErrors, unexpectedBackendRequests);

  await page.setViewportSize({ width: 853, height: 2416 });
  await page.goto('/pages/region/reporting-form?prototypeScene=validation');

  const uploadEntry = page.locator('.reporting-form-upload');
  await uploadEntry.focus();
  await uploadEntry.press('Enter');
  await expect(page.getByText('附件上传功能准备中', { exact: true })).toBeVisible();

  const exampleEntry = page.locator('.reporting-form-example');
  await exampleEntry.focus();
  await exampleEntry.press('Space');
  await expect(page.locator('.reporting-form-field-error')).toHaveCount(0);
  await expect(page.locator('.reporting-form-input input').nth(0)).toHaveValue('138.6');

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});

(['Enter', 'Space'] as const).forEach((keyboardKey) => {
  test(`reporting form back entry returns with ${keyboardKey}`, async ({ page }) => {
    const consoleErrors: string[] = [];
    const unexpectedBackendRequests: string[] = [];
    captureClientFailures(page, consoleErrors, unexpectedBackendRequests);

    await page.setViewportSize({ width: 853, height: 2416 });
    await openPrototypeScene(page, '33-pending-report-tasks');
    const previousUrl = page.url();

    await page.goto(
      '/pages/region/reporting-form?prototypeScene=validation',
      { waitUntil: 'networkidle' },
    );

    const backEntry = page.locator('.reporting-form-header__back');
    await backEntry.focus();
    await expect(backEntry).toBeFocused();
    await backEntry.press(keyboardKey);
    await expect(page).toHaveURL(previousUrl);

    expect(consoleErrors).toEqual([]);
    expect(unexpectedBackendRequests).toEqual([]);
  });
});
