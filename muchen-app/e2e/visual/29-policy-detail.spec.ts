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

test('prototype 29 request audit rejects app API root and allowlist lookalikes', () => {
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

test('prototype 29 policy source detail matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '29-policy-source-detail');

  await expect(page.locator('.policy-detail-prototype-canvas')).toBeVisible();
  await expect(page.getByText('政策原文', { exact: true })).toBeVisible();
  await expect(page.getByText('知识库来源详情', { exact: true })).toBeVisible();
  await expect(page.getByText('命中段落', { exact: true })).toBeVisible();
  await expect(page.getByText('关联段落', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '返回回答' })).toBeVisible();

  const capturePath = testInfo.outputPath('29-policy-detail.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '29-policy-source-detail',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/29-AI依据-政策原文详情.png'),
    actualPath: capturePath,
    referenceName: '29-AI依据-政策原文详情.png',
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

test('prototype 29 actions support Enter and Space and stay local', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  for (const controlName of ['返回', '返回回答']) {
    await openPrototypeScene(page, '29-policy-source-detail');
    const enterOrigin = new URL(page.url()).origin;
    await page.getByRole('button', { name: controlName, exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/pages\/region\/ai-sources(?:\?|$)/);
    expect(new URL(page.url()).origin).toBe(enterOrigin);

    await openPrototypeScene(page, '29-policy-source-detail');
    const spaceOrigin = new URL(page.url()).origin;
    await page.getByRole('button', { name: controlName, exact: true }).focus();
    await page.keyboard.press('Space');
    await expect(page).toHaveURL(/\/pages\/region\/ai-sources(?:\?|$)/);
    expect(new URL(page.url()).origin).toBe(spaceOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 29 keeps non-default route parameters on the dynamic page', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '29-policy-source-detail');

  const route = new URL(page.url());
  route.searchParams.set('prototypeScene', 'other-scene');
  route.searchParams.set('policyId', 'other-policy');
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  await expect(page.locator('.policy-detail-prototype-canvas')).toHaveCount(0);
  await expect(page.locator('.policy-page')).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});
