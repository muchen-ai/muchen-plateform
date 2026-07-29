import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
  return pathname.startsWith('/app-api/') && pathname !== '/app-api/member/user/get';
};

test('prototype 39 OCR review matches the approved reference', async ({ page }, testInfo) => {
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

  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '39-ocr-review');

  await expect(page.getByText('识别校对', { exact: true })).toBeVisible();
  await expect(page.getByText('核对后回填正式表单', { exact: true })).toBeVisible();
  await expect(page.getByText('需核对1项', { exact: true })).toBeVisible();
  await expect(page.getByText('已识别4个字段', { exact: true })).toBeVisible();
  await expect(page.locator('.ocr-review-document__overlay')).toHaveCount(1);
  await expect(page.getByText('匹配第3行：工业投资完成额', { exact: true })).toBeVisible();
  await expect(page.locator('.ocr-review-field__input input').first()).toHaveValue(
    '工业投资完成额',
  );
  await expect(page.getByText('人工确认字段', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('39-ocr-review.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '39-ocr-review',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/39-OCR识别校对.png'),
    actualPath: capturePath,
    referenceName: '39-OCR识别校对.png',
    consoleErrors,
    unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('prototype 39 OCR review supports correction, confirmation, and retaking', async ({
  page,
}) => {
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

  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '39-ocr-review');

  const yearOnYearInput = page.locator('.ocr-review-field__input input').nth(2);
  await page.getByLabel('编辑同比增速').click();
  await expect(yearOnYearInput).toBeFocused();
  await yearOnYearInput.fill('8.6%');
  await expect(yearOnYearInput).toHaveValue('8.6%');

  await page.getByText('人工确认字段', { exact: true }).click();
  await expect(page.getByText('字段已确认', { exact: true })).toBeVisible();

  await page.getByText('重新拍摄', { exact: true }).click();
  await expect(page).toHaveURL(/\/pages\/region\/ocr-camera/);

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});
