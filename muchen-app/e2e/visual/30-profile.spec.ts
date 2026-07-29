import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

test('prototype 30 profile page matches the approved reference', async ({ page }, testInfo) => {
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

  await page.setViewportSize({ width: 853, height: 2096 });
  await openPrototypeScene(page, '30-profile');

  const capturePath = testInfo.outputPath('30-profile.png');
  await page.screenshot({
    path: capturePath,
    fullPage: false,
    animations: 'disabled',
  });

  const result = await comparePrototypeImages({
    prototypeKey: '30-profile',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/30-我的.png'),
    actualPath: capturePath,
    referenceName: '30-我的.png',
    consoleErrors,
    unexpectedBackendRequests,
    maxDiffPixelRatio: 0.05,
  });

  expect(result.referenceSize).toEqual([853, 2096]);
  expect(result.actualSize).toEqual([853, 2096]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThanOrEqual(0.05);
  expect(result.maxDiffPixelRatio).toBe(0.05);
  expect(result.finalResult).toBe('passed');
});
