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
    if (isUnexpectedBackendRequest(request.url())) unexpectedBackendRequests.push(request.url());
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

const visibleDepartments = [
  '市统计局',
  '市发展改革委',
  '市工业和信息化局',
  '市财政局',
  '市生态环境局',
  '市农业农村局',
  '市民政局',
  '市人力资源社会保障局',
  '市市场监督管理局',
  '市卫生健康委',
  '市文化广电和旅游局',
  '市大数据中心',
] as const;

test('prototype 05 audits the exact framework request pathname', () => {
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

  cases.forEach(([url, unexpected]) => expect(isUnexpectedBackendRequest(url), url).toBe(unexpected));
});

test('prototype 05 data by department matches the approved reference', async ({ page }, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2119 });
  await openPrototypeScene(page, '05-data-by-department');

  await expect(page.getByText('全部数据', { exact: true })).toBeVisible();
  await expect(page.getByText('责任部门', { exact: true })).toBeVisible();
  await expect(page.getByText('共23个部门', { exact: true })).toBeVisible();
  await expect(page.locator('.indicator-department-row')).toHaveCount(12);
  await expect(page.getByText('市统计局', { exact: true })).toBeVisible();
  await expect(page.getByText('市大数据中心', { exact: true })).toBeVisible();
  await expect(
    page.getByText('另有市教育局、市水务局、市林草局、市科技局等11个责任部门', { exact: true }),
  ).toBeVisible();

  const capturePath = testInfo.outputPath('05-data-by-department.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '05-data-by-department',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/05-全部数据-按部门.png'),
    actualPath: capturePath,
    referenceName: '05-全部数据-按部门.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 2119]);
  expect(result.actualSize).toEqual([853, 2119]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('prototype 05 shell, tabs, filter and search use real Enter and Space events', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2119 });

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '05-data-by-department');
    const prototypeOrigin = new URL(page.url()).origin;

    const departmentTab = page.getByRole('button', { name: '切换到按部门' });
    await departmentTab.focus();
    await page.keyboard.press(key);
    await expect(departmentTab).toHaveAttribute('aria-pressed', 'true');
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    const filterButton = page.getByRole('button', { name: '筛选全部数据' });
    await filterButton.focus();
    await page.keyboard.press(key);
    await expect(page.getByText('当前展示全部责任部门', { exact: true })).toBeVisible();
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    const searchbox = page.getByRole('searchbox', { name: '搜索指标、板块或部门' });
    await searchbox.locator('input').fill('经济');
    await page.getByRole('button', { name: '搜索', exact: true }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(/prototypeScene=search-results/);
    expect(new URL(page.url()).searchParams.get('keyword')).toBe('经济');
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);

    await openPrototypeScene(page, '05-data-by-department');
    const sectorTab = page.getByRole('button', { name: '切换到按板块' });
    await sectorTab.focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(/prototypeScene=sector/);
    await expect(page.getByText('主题板块', { exact: true })).toBeVisible();
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 05 search preserves URL-reserved keyword characters', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  const reservedKeyword = '经济&prototypeScene=department#=';
  const encodedKeyword = encodeURIComponent(reservedKeyword);
  await page.setViewportSize({ width: 853, height: 2119 });
  await openPrototypeScene(page, '05-data-by-department');
  const prototypeOrigin = new URL(page.url()).origin;

  const searchbox = page.getByRole('searchbox', { name: '搜索指标、板块或部门' });
  await searchbox.locator('input').fill(reservedKeyword);
  await searchbox.locator('input').press('Enter');

  await expect(page).toHaveURL(/prototypeScene=search-results/);
  expect(new URL(page.url()).searchParams.get('prototypeScene')).toBe('search-results');
  expect(new URL(page.url()).searchParams.getAll('prototypeScene')).toEqual(['search-results']);
  expect(new URL(page.url()).searchParams.get('keyword')).toBe(encodedKeyword);
  expect(page.url()).not.toContain(`keyword=${reservedKeyword}`);
  expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  await expect(
    page.getByRole('searchbox', { name: '搜索指标、板块或部门' }).locator('input'),
  ).toHaveValue(reservedKeyword);

  expectCleanDiagnostics(diagnostics);
});

test('prototype 05 every visible department entry stays same-origin with Enter and Space', async ({ page }) => {
  test.setTimeout(120_000);
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2119 });

  for (const key of ['Enter', 'Space']) {
    for (const department of visibleDepartments) {
      await openPrototypeScene(page, '05-data-by-department');
      const prototypeOrigin = new URL(page.url()).origin;
      await page.getByRole('button', { name: `查看${department}部门详情` }).focus();
      await page.keyboard.press(key);

      if (department === '市统计局') {
        await expect(page).toHaveURL(
          /\/pages\/region\/department-detail\?.*prototypeScene=statistics-bureau/,
        );
        await expect(page.getByText('市统计局', { exact: true }).first()).toBeVisible();
      } else {
        await expect(page.getByText(`${department}部门详情为演示入口`, { exact: true })).toBeVisible();
      }
      expect(new URL(page.url()).origin).toBe(prototypeOrigin);
    }
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 05 returns home with Enter and Space', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 2119 });

  for (const key of ['Enter', 'Space']) {
    await openPrototypeScene(page, '05-data-by-department');
    const prototypeOrigin = new URL(page.url()).origin;
    await page.getByRole('button', { name: '返回' }).focus();
    await page.keyboard.press(key);
    await expect(page).toHaveURL(`${prototypeOrigin}/`);
    expect(new URL(page.url()).origin).toBe(prototypeOrigin);
  }

  expectCleanDiagnostics(diagnostics);
});
