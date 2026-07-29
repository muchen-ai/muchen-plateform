import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const frameworkApiAllowlist = new Set(['/app-api/member/user/get']);
const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
  return pathname.startsWith('/app-api/') && !frameworkApiAllowlist.has(pathname);
};

test('prototype 43 submitted task list matches the approved reference', async ({
  page,
}, testInfo) => {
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
  await openPrototypeScene(page, '43-submitted-task-list');

  await expect(page.getByText('提交后任务状态已同步', { exact: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: /待填报\s*2/ })).toBeVisible();
  await expect(page.getByRole('tab', { name: /待审核\s*3/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(
    page.getByText('“工业投资完成额”已提交，待填报从3项变为2项，待审核增至3项。', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByText('工业投资完成额', { exact: true })).toBeVisible();
  await expect(page.getByText('提交于 07-27 11:08', { exact: true })).toBeVisible();
  await expect(page.getByText('已提交', { exact: true })).toHaveCount(3);
  await expect(page.getByText('部门审核', { exact: true })).toHaveCount(3);
  await expect(page.getByText('归集入库', { exact: true })).toHaveCount(3);

  const capturePath = testInfo.outputPath('43-submitted-task-list.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '43-submitted-task-list',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/43-提交后任务列表.png'),
    actualPath: capturePath,
    referenceName: '43-提交后任务列表.png',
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

test('prototype 43 keeps the updated counts while switching task tabs', async ({ page }) => {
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
  await openPrototypeScene(page, '43-submitted-task-list');

  await page.getByRole('tab', { name: /待填报\s*2/ }).click();
  await expect(page.getByRole('tab', { name: /待填报\s*2/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator('.reporting-task-card')).toHaveCount(2);

  await page.getByRole('tab', { name: /待审核\s*3/ }).click();
  await expect(page.getByRole('tab', { name: /待审核\s*3/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByText('工业投资完成额', { exact: true })).toBeVisible();

  await page.getByRole('tab', { name: /已完成\s*12/ }).click();
  await expect(page.getByRole('tab', { name: /已完成\s*12/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator('.reporting-task-card')).toHaveCount(12);
  await expect(page.getByText('进入填报', { exact: true })).toHaveCount(0);

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});

test('prototype 43 opens the submitted review task in an explicit reporting scene', async ({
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
  await openPrototypeScene(page, '43-submitted-task-list');

  await page.getByText('工业投资完成额', { exact: true }).click();

  await expect(page).toHaveURL(
    /\/pages\/region\/reporting-form\?.*taskId=task-2026-06-statistics.*prototypeScene=empty/,
  );
  await expect(page.getByText('指标填报', { exact: true })).toBeVisible();
  await expect(page.getByText('工业投资完成额', { exact: true })).toBeVisible();
  await expect(page.getByText('本期数据', { exact: true })).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});
