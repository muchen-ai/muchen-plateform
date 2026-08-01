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

test('prototype 02 audits the exact framework request pathname', () => {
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

test('prototype 02 data by sector matches the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '02-data-by-sector');

  await expect(page.locator('.sector-prototype-canvas__image')).toBeVisible();
  await expect(page.getByRole('region', { name: '全部数据主题板块' })).toBeAttached();
  await expect(page.getByRole('button', { name: '切换到按板块' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.data-sector-card')).toHaveCount(8);
  await expect(page.getByText('经济运行', { exact: true })).toBeVisible();
  await expect(page.getByText('政务与关爱', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('02-data-by-sector.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '02-data-by-sector',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/02-全部数据-按板块.png'),
    actualPath: capturePath,
    referenceName: '02-全部数据-按板块.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 1845]);
  expect(result.actualSize).toEqual([853, 1845]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('prototype 02 retains the approved canvas and sector entry at phone width', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 430, height: 932 });
  await openPrototypeScene(page, '02-data-by-sector');

  await expect(page.locator('.sector-prototype-canvas__image')).toHaveJSProperty('clientWidth', 430);
  await expect(page.locator('.sector-prototype-canvas__image')).toHaveJSProperty('clientHeight', 930);
  const cardTargets = page.locator('.sector-prototype-canvas .data-sector-card');
  await expect(cardTargets).toHaveCount(8);
  for (let index = 0; index < 8; index += 1) {
    const targetBox = await cardTargets.nth(index).boundingBox();
    expect(targetBox?.width).toBeGreaterThan(180);
    expect(targetBox?.height).toBeGreaterThan(90);
  }
  await page.getByRole('button', { name: '查看经济运行板块详情' }).click();
  await expect(page).toHaveURL(/\/pages\/region\/sector-detail\?.*prototypeScene=economic-situation/);
  expectCleanDiagnostics(diagnostics);
});

test('prototype 02 tabs, filter and search use real Enter and Space events', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '02-data-by-sector');
    const prototypeOrigin = new URL(page.url()).origin;

    const sectorTab = page.getByRole('button', { name: '切换到按板块' });
    await sectorTab.focus();
    await page.keyboard.press(key);
    await expect(sectorTab).toHaveAttribute('aria-pressed', 'true');
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    const filterButton = page.getByRole('button', { name: '筛选全部数据' });
    await filterButton.focus();
    await page.keyboard.press(key);
    await expect(page.getByText('当前展示全部主题板块', { exact: true })).toBeVisible();
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    const keyword = key === 'Enter' ? '经济' : `${'a'.repeat(63)}😀`;
    const searchbox = page.getByRole('searchbox', { name: '搜索指标、板块或部门' });
    await expect(searchbox).toBeVisible();
    await searchbox.locator('input').fill(keyword);
    await expect(searchbox.locator('input')).toHaveCSS('opacity', '1');
    await page.getByRole('button', { name: '搜索' }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(/prototypeScene=search-results/);
    expect(new URL(page.url()).searchParams.get('keyword')).toBe(keyword);
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    await openPrototypeScene(page, '02-data-by-sector');
    const departmentTab = page.getByRole('button', { name: '切换到按部门' });
    await departmentTab.focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(/prototypeScene=department/);
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 02 sector detail cards navigate locally with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '02-data-by-sector');
    const prototypeOrigin = new URL(page.url()).origin;
    await page.getByRole('button', { name: '查看经济运行板块详情' }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(
      /\/pages\/region\/sector-detail\?.*prototypeScene=economic-situation/,
    );
    await expect(page.getByText('经济运行', { exact: true })).toBeVisible();
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 02 returns home with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '02-data-by-sector');
    const prototypeOrigin = new URL(page.url()).origin;
    await page.getByRole('button', { name: '返回' }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(`${prototypeOrigin}/`);
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});
