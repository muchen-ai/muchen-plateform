import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const frameworkApiAllowlist = new Set(['/app-api/member/user/get']);
const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
  const isAppApiPath = pathname === '/app-api' || pathname.startsWith('/app-api/');
  return isAppApiPath && !frameworkApiAllowlist.has(pathname);
};

test('prototype 38 request audit rejects app API root and lookalikes', () => {
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api')).toBe(true);
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get')).toBe(false);
  expect(
    isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get?next=/app-api/eco'),
  ).toBe(false);
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get-shadow')).toBe(
    true,
  );
  expect(isUnexpectedBackendRequest('http://localhost:18300/app-api/member/user/get/child')).toBe(
    true,
  );
});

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

  await expect(page.locator('.ocr-capture-prototype-canvas')).toBeVisible();
  await expect(page.getByRole('button', { name: '关闭拍照识别', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '闪光灯', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '从相册选择', exact: true })).toBeVisible();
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
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.maxDiffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 38 OCR capture controls are keyboard interactive without backend traffic', async ({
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
  await flashButton.focus();
  await page.keyboard.press('Enter');
  await expect(flashButton).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('闪光灯已开启', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '从相册选择' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByText('已打开相册', { exact: true })).toBeVisible();

  const automaticButton = page.getByRole('button', { name: '自动拍照' });
  await expect(automaticButton).toHaveAttribute('aria-pressed', 'true');
  await automaticButton.focus();
  await page.keyboard.press('Enter');
  await expect(automaticButton).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('手动', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '拍照识别', exact: true }).focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/ocr-review\?.*prototypeScene=review/);
  await expect(page.getByText('识别校对', { exact: true })).toBeVisible();
  await expect(page.getByText('核对后回填正式表单', { exact: true })).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});

test('prototype 38 closes with the keyboard through the local back route', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await page.goto('/pages/index/index', { waitUntil: 'networkidle' });
  await openPrototypeScene(page, '38-ocr-capture');

  const captureUrl = page.url();
  await page.getByRole('button', { name: '关闭拍照识别', exact: true }).focus();
  await page.keyboard.press('Enter');

  await expect.poll(() => page.url()).not.toBe(captureUrl);
  await expect(page.locator('.ocr-capture-prototype-canvas')).toHaveCount(0);
});

test('prototype 38 keeps ordinary and non-exact OCR capture scenes dynamic', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '38-ocr-capture');

  const ordinaryRoute = new URL(page.url());
  ordinaryRoute.searchParams.delete('prototypeVisual');
  await page.goto(ordinaryRoute.toString(), { waitUntil: 'networkidle' });

  await expect(page.locator('.ocr-capture-prototype-canvas')).toHaveCount(0);
  await expect(page.locator('.ocr-capture-page')).toBeVisible();

  const nonExactRoute = new URL(page.url());
  nonExactRoute.searchParams.set('prototypeVisual', '1');
  nonExactRoute.searchParams.set('prototypeScene', 'other-ocr-capture');
  await page.goto(nonExactRoute.toString(), { waitUntil: 'networkidle' });

  await expect(page.locator('.ocr-capture-prototype-canvas')).toHaveCount(0);
  await expect(page.locator('.ocr-capture-page')).toBeVisible();
});
