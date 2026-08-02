import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

test('prototype 33 pending reporting tasks matches the approved reference', async ({
  page,
}, testInfo) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  page.on('request', (request) => {
    if (/\/app-api\/eco\//.test(request.url())) unexpectedBackendRequests.push(request.url());
  });

  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '33-pending-report-tasks');

  await expect(page.locator('.pending-reporting-tasks-prototype-canvas')).toBeVisible();
  await expect(page.getByText('我的填报', { exact: true })).toBeVisible();
  await expect(page.getByText('工业投资完成额', { exact: true })).toBeVisible();
  await expect(page.getByText('一般公共预算收入', { exact: true })).toBeVisible();
  await expect(page.getByText('省列重大项目完成投资', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('33-pending-report-tasks.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '33-pending-report-tasks',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/33-我的填报-待填报.png',
    ),
    actualPath: capturePath,
    referenceName: '33-我的填报-待填报.png',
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

test('prototype 33 pending reporting task enters the empty reporting form', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '33-pending-report-tasks');

  await page.getByRole('button', { name: '进入填报 工业投资完成额' }).click();
  await expect(page).toHaveURL(
    /\/pages\/region\/reporting-form\?.*taskId=task-2026-06-statistics.*prototypeScene=empty/,
  );
});

test('prototype 33 keeps ordinary visits on the dynamic task page', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '33-pending-report-tasks');

  const route = new URL(page.url());
  route.searchParams.set('prototypeScene', 'other-pending');
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  await expect(page.locator('.pending-reporting-tasks-prototype-canvas')).toHaveCount(0);
  await expect(page.locator('.reporting-tasks-page')).toBeVisible();
});
