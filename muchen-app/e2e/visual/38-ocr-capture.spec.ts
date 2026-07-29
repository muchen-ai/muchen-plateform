import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const isUnexpectedBackendRequest = (url: string) =>
  /\/app-api\//.test(url) && !/\/app-api\/member\/user\/get/.test(url);

test('prototype 38 OCR capture matches the approved reference', async ({ page }, testInfo) => {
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
  await openPrototypeScene(page, '38-ocr-capture');

  await expect(page.getByText('拍照智能填报', { exact: true })).toBeVisible();
  await expect(page.getByText('请将统计报表完整置于框内', { exact: true })).toBeVisible();
  await expect(
    page.getByText('AI将识别指标名称、数值、同比和统计周期', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('图片仅用于本次数据识别，不会用于模型训练', { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: '拍照识别', exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('38-ocr-capture.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '38-ocr-capture',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/38-OCR拍照识别.png'),
    actualPath: capturePath,
    referenceName: '38-OCR拍照识别.png',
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

test('prototype 38 OCR capture controls are interactive without backend traffic', async ({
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
  await openPrototypeScene(page, '38-ocr-capture');

  const flashButton = page.getByRole('button', { name: '闪光灯' });
  await expect(flashButton).toHaveAttribute('aria-pressed', 'false');
  await flashButton.click();
  await expect(flashButton).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('闪光灯已开启', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '从相册选择' }).click();
  await expect(page.getByText('已打开相册', { exact: true })).toBeVisible();

  const automaticButton = page.getByRole('button', { name: '自动拍照' });
  await expect(automaticButton).toHaveAttribute('aria-pressed', 'true');
  await automaticButton.click();
  await expect(automaticButton).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('手动', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '拍照识别', exact: true }).click();
  await expect(page).toHaveURL(/\/pages\/region\/ocr-review\?.*prototypeScene=review/);
  await expect(page.getByText('识别校对', { exact: true })).toBeVisible();
  await expect(page.getByText('核对后回填正式表单', { exact: true })).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});
