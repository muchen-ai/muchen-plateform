import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

test('prototype 32 reporting notice matches the approved reference', async ({
  page,
}, testInfo) => {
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
  await openPrototypeScene(page, '32-reporting-notice');
  await expect(page.getByText('消息中心', { exact: true })).toBeVisible();
  await expect(page.getByText('2条填报通知，均未读', { exact: true })).toBeVisible();
  await expect(page.getByText('填报提醒', { exact: true })).toBeVisible();
  await expect(page.getByText('填报催办', { exact: true })).toBeVisible();
  await expect(page.getByText('预警通知', { exact: true })).toHaveCount(0);

  const capturePath = testInfo.outputPath('32-reporting-notice.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });

  const result = await comparePrototypeImages({
    prototypeKey: '32-reporting-notice',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/32-消息中心-填报通知.png',
    ),
    actualPath: capturePath,
    referenceName: '32-消息中心-填报通知.png',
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

test('prototype 32 reporting notice marks messages read and enters reporting tasks', async ({
  page,
}) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '32-reporting-notice');

  await page.getByText('全部已读', { exact: true }).click();
  await expect(page.getByText('2条填报通知，均已读', { exact: true })).toBeVisible();

  await page.getByText('填报提醒', { exact: true }).click();
  await expect(page).toHaveURL(/\/pages\/region\/reporting-tasks/);
});
