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

test('OCR backfilled request audit only allows the exact current-user pathname', () => {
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

test('prototype 41 OCR backfilled reporting form matches the approved reference', async ({
  page,
}, testInfo) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];
  captureClientFailures(page, consoleErrors, unexpectedBackendRequests);

  await page.setViewportSize({ width: 853, height: 2423 });
  await openPrototypeScene(page, '41-ocr-filled-report');

  await expect(page.getByText('校验通过', { exact: true })).toBeVisible();
  await expect(
    page.getByText('以下内容由OCR识别回填，请核对后提交', { exact: true }),
  ).toBeVisible();
  await expect(page.locator('.reporting-form-input input').nth(0)).toHaveValue('85640');
  await expect(page.locator('.reporting-form-input input').nth(1)).toHaveValue('8.4');
  await expect(page.locator('.reporting-form-picker').nth(0)).toContainText('2026年上半年');
  await expect(page.locator('.reporting-form-picker').nth(1)).toContainText('工业投资统计月报');
  await expect(page.locator('.reporting-form-textarea textarea')).toHaveValue(
    '根据2026年上半年工业投资统计月报识别回填。',
  );
  await expect(page.getByText('工业投资统计月报.jpg', { exact: true })).toBeVisible();
  await expect(page.getByText('1.8MB · OCR原始图片', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('41-ocr-backfilled-reporting-form.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '41-ocr-backfilled-reporting-form',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/41-OCR回填后表单.png',
    ),
    actualPath: capturePath,
    referenceName: '41-OCR回填后表单.png',
    consoleErrors,
    unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 2423]);
  expect(result.actualSize).toEqual([853, 2423]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('OCR backfilled form supports mouse and keyboard actions before submitting', async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];
  captureClientFailures(page, consoleErrors, unexpectedBackendRequests);

  await page.setViewportSize({ width: 853, height: 2423 });
  await openPrototypeScene(page, '41-ocr-filled-report');

  await page.locator('.reporting-form-action--draft').click();
  await expect(page.getByText('草稿已保存', { exact: true })).toBeVisible();

  const sourceAttachment = page.locator('.reporting-form-upload--linked');
  await sourceAttachment.focus();
  await expect(sourceAttachment).toBeFocused();
  await sourceAttachment.press('Space');
  await expect(page.getByText('已关联OCR原始图片', { exact: true })).toBeVisible();

  const currentValueInput = page.locator('.reporting-form-input input').first();
  await currentValueInput.fill('');
  await currentValueInput.press('Tab');
  const currentValueError = page.getByText('请输入本期数值', { exact: true });
  const submitButton = page.locator('.reporting-form-submit');
  await submitButton.focus();
  await submitButton.press('Enter');
  await expect(currentValueError).toBeVisible();
  await expect(page).toHaveURL(/prototypeScene=ocr-filled/);

  await currentValueInput.fill('85640');
  await currentValueInput.press('Tab');
  await expect(currentValueError).toBeHidden();

  await submitButton.focus();
  await expect(submitButton).toBeFocused();
  await submitButton.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/report-success\?.*prototypeScene=success/);
  await expect(page.getByRole('heading', { name: '提交成功', exact: true })).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});
