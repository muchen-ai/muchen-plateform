import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const isUnexpectedBackendRequest = (url: string) => {
  const { pathname } = new URL(url);
  const isAppApiPath = pathname === '/app-api' || pathname.startsWith('/app-api/');
  return isAppApiPath && pathname !== '/app-api/member/user/get';
};

const observeRuntime = (page) => {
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

test('prototype 11 news detail matches the approved reference', async ({ page }, testInfo) => {
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1:18300/app-api/member/user/get?next=/app-api/private',
    ),
  ).toBe(false);
  [
    'http://127.0.0.1:18300/app-api',
    'http://127.0.0.1:18300/app-api/member/user/get-shadow',
    'http://127.0.0.1:18300/app-api/member/user/get/child',
    'http://127.0.0.1:18300/app-api/private?next=/app-api/member/user/get',
  ].forEach((url) => expect(isUnexpectedBackendRequest(url)).toBe(true));
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1:18300/public?next=/app-api/member/user/get-shadow',
    ),
  ).toBe(false);

  const runtime = observeRuntime(page);

  await page.setViewportSize({ width: 853, height: 2000 });
  await openPrototypeScene(page, '11-news-detail');

  await expect(page.locator('.news-detail-prototype-canvas')).toBeVisible();
  await expect(page.getByRole('region', { name: '资讯详情', exact: true })).toHaveCount(1);
  await expect(page.getByRole('button', { name: '返回', exact: true })).toHaveAttribute(
    'tabindex',
    '0',
  );

  const capturePath = testInfo.outputPath('11-news-detail.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });

  const result = await comparePrototypeImages({
    prototypeKey: '11-news-detail',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/11-资讯详情.png'),
    actualPath: capturePath,
    referenceName: '11-资讯详情.png',
    consoleErrors: runtime.consoleErrors,
    unexpectedBackendRequests: runtime.unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 2000]);
  expect(result.actualSize).toEqual([853, 2000]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 11 news detail returns to the previous route', async ({ page }) => {
  const runtime = observeRuntime(page);

  await page.setViewportSize({ width: 853, height: 2000 });
  await page.goto('/pages/region/news?prototypeVisual=1');
  await openPrototypeScene(page, '11-news-detail');

  const backButton = page.locator('[aria-label="返回"]');
  await backButton.focus();
  await expect(backButton).toBeFocused();
  await backButton.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/news(?:\?|$)/);

  await openPrototypeScene(page, '11-news-detail');
  const backButtonBySpace = page.locator('[aria-label="返回"]');
  await backButtonBySpace.focus();
  await backButtonBySpace.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/news(?:\?|$)/);
  expect(runtime.consoleErrors).toEqual([]);
  expect(runtime.unexpectedBackendRequests).toEqual([]);
});

test('prototype 11 displays the article selected from the news feed', async ({ page }) => {
  const runtime = observeRuntime(page);

  await page.setViewportSize({ width: 853, height: 2000 });
  await page.goto('/pages/region/news?prototypeVisual=1&prototypeScene=economic-news');
  await page
    .getByRole('button', {
      name: '查看新闻：全市固定资产投资保持增长，重大项目建设加快推进',
      exact: true,
    })
    .click();

  await expect(page).toHaveURL(/newsId=news-fixed-investment/);
  await expect(page).toHaveURL(/prototypeScene=economic-news/);
  await expect(
    page.getByText(/^全市固定资产投资保持增长，\s*重大项目建设加快推进$/),
  ).toBeVisible();
  await expect(page.getByText(/市委常委会会议强调/)).toHaveCount(0);
  expect(runtime.consoleErrors).toEqual([]);
  expect(runtime.unexpectedBackendRequests).toEqual([]);
});
