import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

test('prototype 35 empty reporting form matches the approved reference', async ({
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

  await page.setViewportSize({ width: 853, height: 2201 });
  await openPrototypeScene(page, '35-empty-reporting-form');

  await expect(page.getByText('指标填报', { exact: true })).toBeVisible();
  await expect(page.getByText('工业投资完成额', { exact: true })).toBeVisible();
  await expect(page.getByText('待填报', { exact: true })).toBeVisible();
  await expect(page.getByText('本期数据', { exact: true })).toBeVisible();
  await expect(page.getByText('补充说明', { exact: true })).toBeVisible();
  await expect(page.getByText('上传来源附件', { exact: true })).toBeVisible();
  await expect(page.locator('.reporting-form-action--draft')).toContainText('保存草稿');
  await expect(page.locator('.reporting-form-action--camera')).toContainText('拍照智能填报');
  await expect(page.locator('.reporting-form-submit')).toContainText('提交审核');

  const capturePath = testInfo.outputPath('35-empty-reporting-form.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '35-empty-reporting-form',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/35-指标填报-空表单.png',
    ),
    actualPath: capturePath,
    referenceName: '35-指标填报-空表单.png',
    consoleErrors,
    unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 2201]);
  expect(result.actualSize).toEqual([853, 2201]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('prototype 35 empty reporting form supports editing and bounded action feedback', async ({
  page,
}) => {
  const unexpectedBackendRequests: string[] = [];
  page.on('request', (request) => {
    if (/\/app-api\/eco\//.test(request.url())) unexpectedBackendRequests.push(request.url());
  });

  await page.setViewportSize({ width: 853, height: 2201 });
  await openPrototypeScene(page, '35-empty-reporting-form');

  await page.locator('.reporting-form-submit').click();
  await expect(page.getByText('请先完成必填项', { exact: true })).toBeVisible();

  const numericInputs = page.locator('.reporting-form-input input');
  await numericInputs.nth(0).fill('138.6');
  await expect(numericInputs.nth(0)).toHaveValue('138.6');
  await numericInputs.nth(1).fill('6.8');
  await expect(numericInputs.nth(1)).toHaveValue('6.8');
  await page.locator('.reporting-form-textarea textarea').fill('数据经部门复核。');
  await expect(page.locator('.reporting-form-textarea textarea')).toHaveValue(
    '数据经部门复核。',
  );

  await page.locator('.reporting-form-picker').first().click();
  const periodOption = page.getByText('2026年6月', { exact: true }).last();
  await expect(periodOption).toBeVisible();
  await periodOption.click();
  await expect(page.locator('.reporting-form-picker').first()).toContainText('2026年6月');

  await page.locator('.reporting-form-picker').nth(1).click();
  const sourceOption = page.getByText('部门统计报表', { exact: true }).last();
  await expect(sourceOption).toBeVisible();
  await sourceOption.click();
  await expect(page.locator('.reporting-form-picker').nth(1)).toContainText('部门统计报表');

  await page.locator('.reporting-form-upload').click();
  await expect(page.getByText('附件上传功能准备中', { exact: true })).toBeVisible();

  await page.locator('.reporting-form-action--draft').click();
  await expect(page.getByText('草稿已保存', { exact: true })).toBeVisible();

  await page.locator('.reporting-form-action--camera').click();
  await expect(page.getByText('拍照智能填报功能准备中', { exact: true })).toBeVisible();

  await page.locator('.reporting-form-submit').click();
  await expect(page.getByText('演示环境暂未接入正式提交', { exact: true })).toBeVisible();
  expect(unexpectedBackendRequests).toEqual([]);
});
