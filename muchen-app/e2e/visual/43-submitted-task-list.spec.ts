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

  await expect(page.locator('.submitted-task-list-prototype-canvas')).toBeVisible();
  await expect(page.getByRole('region', { name: '我的填报已提交' })).toBeVisible();
  await expect(page.getByRole('tab', { name: /待填报\s*2/ })).toBeVisible();
  await expect(page.getByRole('tab', { name: /待审核\s*3/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(
    page.getByRole('button', { name: '查看审核任务 工业投资完成额' }),
  ).toBeVisible();

  const capturePath = testInfo.outputPath('43-submitted-task-list.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '43-submitted-task-list',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/43-提交后任务列表.png'),
    actualPath: capturePath,
    referenceName: '43-提交后任务列表.png',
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

  await page.getByRole('button', { name: '查看审核任务 工业投资完成额' }).click();

  await expect(page).toHaveURL(
    /\/pages\/region\/reporting-form\?.*taskId=task-2026-06-statistics.*prototypeScene=empty/,
  );
  await expect(page.getByText('指标填报', { exact: true })).toBeVisible();
  await expect(page.getByText('工业投资完成额', { exact: true })).toBeVisible();
  await expect(page.getByText('本期数据', { exact: true })).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
});
