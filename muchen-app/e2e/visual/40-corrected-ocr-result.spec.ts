import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
  return pathname.startsWith('/app-api/') && pathname !== '/app-api/member/user/get';
};

const captureRuntimeDiagnostics = (page: Page) => {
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

test('prototype 40 corrected OCR result matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = captureRuntimeDiagnostics(page);

  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '40-corrected-ocr-result');

  await expect(page.getByText('已校验', { exact: true })).toBeVisible();
  await expect(page.getByText('整体置信度 99%', { exact: true })).toBeVisible();
  await expect(page.getByText('人工校验完成', { exact: true })).toBeVisible();
  await expect(page.getByText('已人工确认', { exact: true })).toBeVisible();
  await expect(
    page.getByText('低置信度字段已人工确认，整体校验通过', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText('确认并回填', { exact: true })).toBeVisible();
  await expect(page.locator('.ocr-review-field--warning')).toHaveCount(0);
  await expect(page.locator('.ocr-review-document__overlay')).toHaveCount(1);

  const capturePath = testInfo.outputPath('40-corrected-ocr-result.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '40-corrected-ocr-result',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/40-OCR识别-人工修正完成.png'),
    actualPath: capturePath,
    referenceName: '40-OCR识别-人工修正完成.png',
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

test('review corrections transition locally into the corrected result and backfill', async ({
  page,
}) => {
  const diagnostics = captureRuntimeDiagnostics(page);

  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '39-ocr-review');

  const yearOnYearInput = page.locator('.ocr-review-field__input input').nth(2);
  await page.getByLabel('编辑同比增速').click();
  await yearOnYearInput.fill('8.6%');
  await page.getByText('人工确认字段', { exact: true }).click();

  await expect(page.getByText('已校验', { exact: true })).toBeVisible();
  await expect(page.getByText('已人工确认', { exact: true })).toBeVisible();
  await expect(yearOnYearInput).toHaveValue('8.6%');
  await expect(
    page.getByText('低置信度字段已人工确认，整体校验通过', { exact: true }),
  ).toBeVisible();

  await page.getByText('确认并回填', { exact: true }).click();
  await expect(page.getByText('已回填正式表单', { exact: true })).toBeVisible();

  expect(diagnostics.consoleErrors).toEqual([]);
  expect(diagnostics.unexpectedBackendRequests).toEqual([]);
});
