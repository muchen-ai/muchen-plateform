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

test('prototype 01 request audit rejects app API root and allowlist lookalikes', () => {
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

test('prototype 01 home matches the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2601 });
  await openPrototypeScene(page, '01-home');

  await expect(page.locator('.home-prototype-canvas')).toBeVisible();
  await expect(page.locator('[data-key-action="news-featured"]')).toHaveCount(1);
  await expect(page.locator('[data-key-action="service-alerts"]')).toHaveCount(1);

  const capturePath = testInfo.outputPath('01-home.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '01-home',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/01-首页.png'),
    actualPath: capturePath,
    referenceName: '01-首页.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 2601]);
  expect(result.actualSize).toEqual([853, 2601]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('prototype 01 renders from the approved phone-size canvas at 430px', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 430, height: 932 });
  await openPrototypeScene(page, '01-home');

  const canvas = page.locator('.home-prototype-canvas');
  await expect(canvas).toBeVisible();
  const canvasBox = await canvas.boundingBox();

  expect(Math.round(canvasBox?.width || 0)).toBe(430);
  expect(Math.round(canvasBox?.height || 0)).toBe(1311);
  await expect(page.locator('[data-key-action="quick-sector"]')).toHaveCount(1);
  await expect(page.locator('[data-key-action="tab-profile"]')).toHaveCount(1);
  await page.screenshot({
    path: testInfo.outputPath('01-home-phone-430.png'),
    fullPage: false,
    animations: 'disabled',
  });
  expectCleanDiagnostics(diagnostics);
});

test('prototype 01 keeps mobile tap targets and navigation visible at phone width', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 430, height: 932 });
  await openPrototypeScene(page, '01-home');
  expectCleanDiagnostics(diagnostics);
  await page.goto('/pages/index/index', { waitUntil: 'networkidle' });

  const sectorEntry = page.locator('[data-key-action="quick-sector"]');
  await expect(sectorEntry).toBeVisible();
  const sectorBox = await sectorEntry.boundingBox();
  expect((sectorBox?.y || 0) + (sectorBox?.height || 0)).toBeLessThanOrEqual(932);
  await sectorEntry.click();
  await expect(page).toHaveURL(/\/pages\/region\/indicators(?:\?|$)/);

  await page.goto('/pages/index/index', { waitUntil: 'networkidle' });
  const fixedTabbar = page.getByLabel('底部导航');
  await expect(fixedTabbar).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath('01-home-phone-interactive-430.png'),
    fullPage: false,
    animations: 'disabled',
  });
  const profileEntry = fixedTabbar.getByRole('button', { name: '我的' });
  await expect(profileEntry).toBeVisible();
  const profileBox = await profileEntry.boundingBox();
  expect((profileBox?.y || 0) + (profileBox?.height || 0)).toBeLessThanOrEqual(932);
  await profileEntry.click();
  await expect(page).toHaveURL(/\/pages\/index\/user(?:\?|$)/);
});

test('primary regional pages retain the same home-style bottom navigation', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 430, height: 932 });
  await openPrototypeScene(page, '01-home');
  await page.goto('/pages/index/index', { waitUntil: 'networkidle' });

  const readTabbarLayout = async () => {
    const tabbar = page.getByLabel('底部导航');
    await expect(tabbar).toBeVisible();
    const box = await tabbar.boundingBox();
    const labels = await tabbar.getByRole('button').allTextContents();
    return {
      height: Math.round(box?.height || 0),
      y: Math.round(box?.y || 0),
      labels,
    };
  };

  const homeLayout = await readTabbarLayout();
  expect(homeLayout).toEqual({ height: 59, y: 873, labels: ['首页', 'AI问数', '我的'] });
  await expect(page.getByRole('button', { name: '首页' }).last()).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.screenshot({
    path: testInfo.outputPath('regional-tabbar-home.png'),
    fullPage: false,
    animations: 'disabled',
  });

  await page.getByLabel('底部导航').getByRole('button', { name: 'AI问数' }).click();
  await expect(page).toHaveURL(/\/pages\/region\/ai-assistant(?:\?|$)/);
  await page.waitForTimeout(550);
  expect(await readTabbarLayout()).toEqual(homeLayout);
  await expect(page.getByRole('button', { name: 'AI问数' }).last()).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.screenshot({
    path: testInfo.outputPath('regional-tabbar-ai.png'),
    fullPage: false,
    animations: 'disabled',
  });

  await page.getByLabel('底部导航').getByRole('button', { name: '我的' }).click();
  await expect(page).toHaveURL(/\/pages\/index\/user(?:\?|$)/);
  expect(await readTabbarLayout()).toEqual(homeLayout);
  await expect(page.getByRole('button', { name: '我的' }).last()).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.screenshot({
    path: testInfo.outputPath('regional-tabbar-profile.png'),
    fullPage: false,
    animations: 'disabled',
  });
  expectCleanDiagnostics(diagnostics);
});

test('prototype 01 activates every home entry with real Enter and Space events', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 853, height: 2601 });
  const actions = [
    ['home-notification', /\/pages\/region\/messages(?:\?|$)/],
    ['hero-analysis', /\/pages\/region\/brief(?:\?|$)/],
    ['quick-sector', /\/pages\/region\/indicators(?:\?|$)/],
    ['quick-department', /\/pages\/region\/departments(?:\?|$)/],
    ['quick-reporting', /\/pages\/region\/reporting-progress(?:\?|$)/],
    ['quick-alerts', /\/pages\/region\/alerts(?:\?|$)/],
    ['home-announcement', /\/pages\/region\/announcement-detail(?:\?|$)/],
    ['news-more', /\/pages\/region\/news(?:\?|$)/],
    ['news-featured', /\/pages\/region\/news-detail(?:\?|$)/],
    ['news-secondary-1', /\/pages\/region\/news-detail(?:\?|$)/],
    ['news-secondary-2', /\/pages\/region\/news-detail(?:\?|$)/],
    ['focus-customize', /\/pages\/region\/indicators(?:\?|$)/],
    ['focus-economy', /\/pages\/region\/sector-detail(?:\?|$)/],
    ['focus-industry', /\/pages\/region\/sector-detail(?:\?|$)/],
    ['focus-projects', /\/pages\/region\/indicators(?:\?|$)/],
    ['focus-environment', /\/pages\/region\/indicators(?:\?|$)/],
    ['focus-agriculture', /\/pages\/region\/indicators(?:\?|$)/],
    ['focus-livelihood', /\/pages\/region\/indicators(?:\?|$)/],
    ['focus-government', /\/pages\/region\/indicators(?:\?|$)/],
    ['focus-all', /\/pages\/region\/indicators(?:\?|$)/],
    ['governance-banner', /\/pages\/region\/indicators(?:\?|$)/],
    ['service-reporting-progress', /\/pages\/region\/reporting-progress(?:\?|$)/],
    ['service-reporting-remind', /\/pages\/region\/report-reminder(?:\?|$)/],
    ['service-alerts', /\/pages\/region\/alerts(?:\?|$)/],
    ['service-alert-details', /\/pages\/region\/alerts(?:\?|$)/],
    ['tab-home', /\/(?:pages\/index\/index)?(?:\?|$)/],
    ['tab-ai', /\/pages\/region\/ai-assistant(?:\?|$)/],
    ['tab-profile', /\/pages\/index\/user(?:\?|$)/],
  ] as const;

  for (const [action, expectedRoute] of actions) {
    for (const key of ['Enter', 'Space'] as const) {
      await openPrototypeScene(page, '01-home');
      const prototypeOrigin = new URL(page.url()).origin;
      const entry = page.locator(`[data-key-action="${action}"]`);
      await expect(entry).toHaveAttribute('role', 'button');
      await expect(entry).toHaveAttribute('tabindex', '0');
      await entry.focus();
      await expect(entry).toBeFocused();
      await page.keyboard.press(key);
      await expect(page).toHaveURL(expectedRoute);
      if (action === 'tab-home') {
        await expect(page.locator('.home-page')).toHaveAttribute('data-last-action', 'tab-home');
      }
      await page.waitForTimeout(80);
      expect(new URL(page.url()).origin).toBe(prototypeOrigin);
    }
  }
});
