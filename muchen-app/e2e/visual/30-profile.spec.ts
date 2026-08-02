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

test('prototype 30 request audit rejects app API root and allowlist lookalikes', () => {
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
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api/member/user/get')).toBe(false);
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

test('prototype 30 profile page matches the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2096 });
  await openPrototypeScene(page, '30-profile');

  await expect(page.locator('.profile-prototype-canvas')).toBeVisible();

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
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 2096]);
  expect(result.actualSize).toEqual([853, 2096]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.maxDiffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 30 activates every profile action with real Enter and Space events', async ({
  page,
}) => {
  test.setTimeout(60_000);
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2096 });

  const actions = [
    ['profile-notice', /\/pages\/region\/messages(?:\?|$)/],
    ['profile-identity', /\/pages\/user\/info(?:\?|$)/],
    ['urgent-report', /\/pages\/region\/reporting-form(?:\?|$)/],
    ['service-messages', /\/pages\/region\/messages(?:\?|$)/],
    ['service-reporting', /\/pages\/region\/reporting-tasks(?:\?|$)/],
    ['service-favorites', /\/pages\/region\/indicators(?:\?|$)/],
    ['service-knowledge', /\/pages\/region\/news(?:\?|$)/],
    ['service-permissions', /\/pages\/region\/indicators(?:\?|$)/],
    ['service-help', /\/pages\/public\/richtext(?:\?|$)/],
    ['service-settings', /\/pages\/public\/setting(?:\?|$)/],
  ] as const;

  for (const [action, expectedRoute] of actions) {
    await openPrototypeScene(page, '30-profile');
    await page.locator(`[data-key-action="${action}"]`).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(expectedRoute);

    await openPrototypeScene(page, '30-profile');
    await page.locator(`[data-key-action="${action}"]`).focus();
    await page.keyboard.press('Space');
    await expect(page).toHaveURL(expectedRoute);
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 30 keeps ordinary profile visits on the dynamic page', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2096 });
  await openPrototypeScene(page, '30-profile');

  const route = new URL(page.url());
  route.searchParams.set('prototypeScene', 'other-profile');
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  await expect(page.locator('.profile-prototype-canvas')).toHaveCount(0);
  await expect(page.locator('.profile-page')).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});
