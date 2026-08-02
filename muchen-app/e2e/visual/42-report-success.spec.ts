import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const frameworkApiAllowlist = new Set(['/app-api/member/user/get']);
const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
  return pathname.startsWith('/app-api/') && !frameworkApiAllowlist.has(pathname);
};

const pressKeyboardKey = async (page: import('@playwright/test').Page, key: 'Enter' | 'Space') => {
  await page.keyboard.press(key);
};

test('prototype 42 report success matches the approved reference', async ({ page }, testInfo) => {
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
  await openPrototypeScene(page, '42-report-success');

  await expect(page.locator('.report-success-prototype-canvas')).toBeVisible();
  await expect(page.getByRole('heading', { name: '提交成功', exact: true })).toBeVisible();
  await expect(page.getByText('指标数据已进入部门审核流程', { exact: true })).toBeVisible();
  await expect(page.getByText('工业投资完成额', { exact: true })).toBeVisible();
  await expect(page.getByText('2026年上半年', { exact: true })).toBeVisible();
  await expect(page.getByText('85,640 万元', { exact: true })).toBeVisible();
  await expect(page.getByText('部门审核', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /查看任务状态/ })).toBeVisible();

  const capturePath = testInfo.outputPath('42-report-success.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '42-report-success',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/42-提交成功.png'),
    actualPath: capturePath,
    referenceName: '42-提交成功.png',
    consoleErrors,
    unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 42 keeps non-success visual routes dynamic', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '42-report-success');

  await page.evaluate(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('prototypeScene', 'other-success');
    window.location.assign(url.toString());
  });

  await expect(page.locator('.report-success-prototype-canvas')).toHaveCount(0);
  await expect(page.locator('.report-success-page')).toBeVisible();
});

test('prototype 42 task-status action remains local for Enter and Space', async ({ page }) => {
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
  for (const key of ['Enter', 'Space'] as const) {
    await openPrototypeScene(page, '42-report-success');
    const origin = new URL(page.url()).origin;
    await page.getByRole('button', { name: /查看任务状态/ }).focus();
    await pressKeyboardKey(page, key);

    await expect(page).toHaveURL(/\/pages\/region\/reporting-tasks\?.*prototypeScene=submitted/);
    expect(new URL(page.url()).origin).toBe(origin);
    await expect(page.getByText('我的填报', { exact: true })).toBeVisible();
    await expect(page.getByText('工业投资完成额', { exact: true })).toBeVisible();
  }

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});
