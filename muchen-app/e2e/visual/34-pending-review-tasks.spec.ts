import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

test('prototype 34 pending review tasks matches the approved reference', async ({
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
  await openPrototypeScene(page, '34-pending-review-tasks');

  await expect(page.locator('.pending-review-tasks-prototype-canvas')).toBeVisible();
  await expect(page.getByRole('tab', { name: /待审核\s*2/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByText('规上工业增加值增速', { exact: true })).toBeVisible();
  await expect(page.getByText('市场主体新增数量', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '查看审核任务 规上工业增加值增速' })).toBeVisible();
  await expect(page.getByRole('button', { name: '查看审核任务 市场主体新增数量' })).toBeVisible();

  const capturePath = testInfo.outputPath('34-pending-review-tasks.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '34-pending-review-tasks',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/34-我的填报-待审核.png',
    ),
    actualPath: capturePath,
    referenceName: '34-我的填报-待审核.png',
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

test('prototype 34 keeps ordinary visits on the dynamic task page', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '34-pending-review-tasks');

  const route = new URL(page.url());
  route.searchParams.set('prototypeScene', 'other-review');
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  await expect(page.locator('.pending-review-tasks-prototype-canvas')).toHaveCount(0);
  await expect(page.locator('.reporting-tasks-page')).toBeVisible();
});

test('prototype 34 opens the selected review task with its real task id', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '34-pending-review-tasks');

  await page.getByRole('button', { name: '查看审核任务 规上工业增加值增速' }).click();
  await expect(page).toHaveURL(
    /\/pages\/region\/reporting-form\?.*taskId=task-2026-06-industry-growth.*prototypeScene=empty/,
  );
});

test('prototype 34 lets users switch back to the pending reporting tasks', async ({ page }) => {
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '34-pending-review-tasks');

  await page.getByRole('tab', { name: /待填报\s*3/ }).click();
  await expect(page.getByRole('tab', { name: /待填报\s*3/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByText('工业投资完成额', { exact: true })).toBeVisible();
});
