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

const routeStaticPage = async (page: Page, pathname: string, title: string) => {
  await page.route(
    (url) => url.pathname === pathname,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: `<!doctype html><title>${title}</title>`,
      }),
  );
};

const pressKeyboardKey = async (page: Page, key: 'Enter' | 'Space') => {
  if (key === 'Enter') {
    await page.keyboard.press('Enter');
    return;
  }
  await page.keyboard.press('Space');
};

test('prototype 28 audits the exact framework request pathname', () => {
  const cases = [
    ['http://127.0.0.1:18300/app-api/member/user/get', false],
    ['http://127.0.0.1:18300/app-api/member/user/get?scope=profile', false],
    ['http://127.0.0.1:18300/app-api', true],
    ['http://127.0.0.1:18300/app-api/member/user/get-shadow', true],
    ['http://127.0.0.1:18300/app-api/member/user/get/child', true],
    ['http://127.0.0.1:18300/app-api/private?next=/app-api/member/user/get', true],
    ['http://127.0.0.1:18300/app-api/member/user/get?next=/app-api/private', false],
    ['http://127.0.0.1:18300/public?next=/app-api/member/user/get-shadow', false],
  ] as const;

  cases.forEach(([url, unexpected]) => {
    expect(isUnexpectedBackendRequest(url), url).toBe(unexpected);
  });
});

test('prototype 28 AI answer sources matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '28-ai-answer-sources');

  await expect(page.locator('.ai-sources-prototype-canvas')).toBeVisible();
  await expect(page.getByText('回答依据', { exact: true })).toBeVisible();
  await expect(page.getByText('本次回答引用6条依据', { exact: true })).toBeVisible();
  await expect(page.getByText('地区生产总值（2026年上半年）', { exact: true })).toBeVisible();
  await expect(page.getByText('白银市2026年上半年经济运行分析', { exact: true })).toBeVisible();
  await expect(page.getByText('权限与脱敏说明', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^查看依据 / })).toHaveCount(6);

  const capturePath = testInfo.outputPath('28-ai-sources.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '28-ai-answer-sources',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/28-AI回答依据.png'),
    actualPath: capturePath,
    referenceName: '28-AI回答依据.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 28 opens every evidence destination locally with Enter and Space', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await routeStaticPage(page, '/pages/region/indicator-detail', '指标详情');
  await routeStaticPage(page, '/pages/region/policy-detail', '政策原文');

  const scenarios = [
    {
      label: '查看依据 地区生产总值（2026年上半年）',
      destination: /\/pages\/region\/indicator-detail\?.*code=GDP/,
    },
    {
      label: '查看依据 三次产业增加值及增速',
      destination: /\/pages\/region\/indicator-detail\?.*code=INDUSTRY_STRUCTURE/,
    },
    {
      label: '查看依据 规模以上工业增加值增速',
      destination: /\/pages\/region\/indicator-detail\?.*code=INDUSTRIAL_VALUE_ADDED/,
    },
    {
      label: '查看依据 固定资产投资增长率',
      destination: /\/pages\/region\/indicator-detail\?.*code=FIXED_ASSET_INVESTMENT/,
    },
    {
      label: '查看依据 白银市2026年上半年经济运行分析',
      destination: /\/pages\/region\/policy-detail\?.*sourceId=economic-analysis/,
    },
    {
      label: '查看依据 地区生产总值核算制度',
      destination: /\/pages\/region\/policy-detail\?.*sourceId=gdp-accounting/,
    },
  ] as const;

  for (const scenario of scenarios) {
    for (const key of ['Enter', 'Space'] as const) {
      await openPrototypeScene(page, '28-ai-answer-sources');
      const origin = new URL(page.url()).origin;
      await page.getByRole('button', { name: scenario.label }).focus();
      await pressKeyboardKey(page, key);
      await expect(page).toHaveURL(scenario.destination);
      expect(new URL(page.url()).origin).toBe(origin);
    }
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 28 back control stays local with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await routeStaticPage(page, '/pages/region/ai-chat', '智能分析');

  for (const key of ['Enter', 'Space'] as const) {
    await openPrototypeScene(page, '28-ai-answer-sources');
    const origin = new URL(page.url()).origin;
    await page.getByRole('button', { name: '返回' }).focus();
    await pressKeyboardKey(page, key);
    await expect(page).toHaveURL(/\/pages\/region\/ai-chat\?.*prototypeScene=indicator-answer/);
    expect(new URL(page.url()).origin).toBe(origin);
  }

  expectCleanDiagnostics(diagnostics);
});
