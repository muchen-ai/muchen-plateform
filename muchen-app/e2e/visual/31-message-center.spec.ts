import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

test('prototype 31 message center matches the approved reference', async ({ page }, testInfo) => {
  const consoleErrors: string[] = [];
  const unexpectedBackendRequests: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  page.on('request', (request) => {
    if (/\/app-api\/eco\//.test(request.url())) {
      unexpectedBackendRequests.push(request.url());
    }
  });

  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '31-message-center');

  await expect(page.getByText('消息中心', { exact: true })).toBeVisible();
  await expect(page.getByText('3条未读消息', { exact: true })).toBeVisible();
  await expect(page.getByText('填报提醒', { exact: true })).toBeVisible();
  await expect(page.getByText('口径更新', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('31-message-center.png');
  await page.screenshot({
    path: capturePath,
    fullPage: false,
    animations: 'disabled',
  });

  const result = await comparePrototypeImages({
    prototypeKey: '31-message-center',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/31-消息中心.png'),
    actualPath: capturePath,
    referenceName: '31-消息中心.png',
    consoleErrors,
    unexpectedBackendRequests,
    maxDiffPixelRatio: 0.05,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThanOrEqual(0.05);
  expect(result.finalResult).toBe('passed');
});

test('prototype 31 message filters and reporting notice entry are interactive', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '31-message-center');

  await page.getByText('预警', { exact: true }).click();
  await expect(page.getByText('预警通知', { exact: true })).toBeVisible();
  await expect(page.getByText('填报提醒', { exact: true })).toHaveCount(0);

  await page.getByText('全部', { exact: true }).click();
  await page.getByText('填报提醒', { exact: true }).click();
  await expect(page).toHaveURL(/\/pages\/region\/message-detail/);
});
