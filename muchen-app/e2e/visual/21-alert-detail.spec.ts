import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const frameworkApiAllowlist = new Set(['/app-api/member/user/get']);

const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
  const isAppApiPath = pathname === '/app-api' || pathname.startsWith('/app-api/');
  return isAppApiPath && !frameworkApiAllowlist.has(pathname);
};

const attachDiagnostics = (page: Page) => {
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

  return { consoleErrors, unexpectedBackendRequests };
};

const expectCleanDiagnostics = ({
  consoleErrors,
  unexpectedBackendRequests,
}: ReturnType<typeof attachDiagnostics>) => {
  expect(consoleErrors).toEqual([]);
  expect(unexpectedBackendRequests).toEqual([]);
};

test('prototype 21 request audit rejects app API root and allowlist lookalikes', () => {
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api')).toBe(true);
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api/member/user/get-shadow')).toBe(
    true,
  );
  expect(
    isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api/member/user/get/child'),
  ).toBe(true);
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1:18300/app-api/private?next=/app-api/member/user/get',
    ),
  ).toBe(true);
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1:18300/app-api/member/user/get?next=/app-api/private',
    ),
  ).toBe(false);
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1:18300/public?next=/app-api/member/user/get-shadow',
    ),
  ).toBe(false);
});

test('prototype 21 alert detail matches the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2230 });
  await openPrototypeScene(page, '21-alert-detail');

  await expect(page.locator('.alert-detail-prototype-canvas')).toBeVisible();
  await expect(page.getByText('预警详情', { exact: true })).toBeVisible();
  await expect(page.getByText('固定资产投资增长率', { exact: true })).toBeVisible();
  await expect(page.getByText('AI原因研判', { exact: true })).toBeVisible();
  await expect(page.getByText('转交责任部门', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('21-alert-detail.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '21-alert-detail',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/21-数据预警详情.png'),
    actualPath: capturePath,
    referenceName: '21-数据预警详情.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 2230]);
  expect(result.actualSize).toEqual([853, 2230]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 21 actions support Enter and Space and stay local', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2230 });

  const scenarios = [
    {
      name: '返回',
      setup: async () => page.goto('/pages/region/alerts?prototypeVisual=1'),
      destination: /\/pages\/region\/alerts(?:\?|$)/,
    },
    {
      name: '转交责任部门',
      setup: async () => Promise.resolve(),
      destination: /\/pages\/region\/alert-receipt\?.*alertId=fixed-asset-investment/,
    },
    {
      name: '继续问 AI',
      setup: async () => Promise.resolve(),
      destination: /\/pages\/region\/ai-chat\?.*source=alert-detail/,
    },
  ] as const;

  for (const scenario of scenarios) {
    for (const key of ['Enter', 'Space'] as const) {
      await scenario.setup();
      await openPrototypeScene(page, '21-alert-detail');
      await page.getByRole('button', { name: scenario.name }).focus();
      await page.keyboard.press(key);
      await expect(page).toHaveURL(scenario.destination);
    }
  }

  expectCleanDiagnostics(diagnostics);
});
