import path from 'node:path';
import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const isUnexpectedBackendRequest = (url: string) => {
  const pathname = new URL(url).pathname;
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

test('prototype 10 backend allowlist matches the exact parsed pathname', () => {
  expect(isUnexpectedBackendRequest('http://127.0.0.1/app-api/member/user/get')).toBe(false);
  expect(isUnexpectedBackendRequest('http://127.0.0.1/app-api')).toBe(true);
  expect(isUnexpectedBackendRequest('http://127.0.0.1/app-api/member/user/get-shadow')).toBe(true);
  expect(
    isUnexpectedBackendRequest(
      'http://127.0.0.1/app-api/region/feed?redirect=/app-api/member/user/get',
    ),
  ).toBe(true);
  expect(
    isUnexpectedBackendRequest('http://127.0.0.1/external?redirect=/app-api/region/feed'),
  ).toBe(false);
});

test('prototype 10 news feed matches the approved reference', async ({ page }, testInfo) => {
  const runtime = observeRuntime(page);

  await page.setViewportSize({ width: 853, height: 1942 });
  await openPrototypeScene(page, '10-news-feed');

  await expect(page.getByText('新闻动态', { exact: true })).toBeVisible();
  await expect(page.getByText('掌握全市数据工作与经济动态', { exact: true })).toBeVisible();
  await expect(
    page.getByText('市委常委会会议强调：全力以赴稳增长扩投资', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText('上半年空气质量优良天数比例达89.6%', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '返回', exact: true })).toHaveAttribute(
    'tabindex',
    '0',
  );
  await expect(
    page.getByRole('button', {
      name: '查看头条：市委常委会会议强调：全力以赴稳增长扩投资',
      exact: true,
    }),
  ).toHaveAttribute('tabindex', '0');

  const capturePath = testInfo.outputPath('10-news-feed.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });

  const result = await comparePrototypeImages({
    prototypeKey: '10-news-feed',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/10-新闻动态.png'),
    actualPath: capturePath,
    referenceName: '10-新闻动态.png',
    consoleErrors: runtime.consoleErrors,
    unexpectedBackendRequests: runtime.unexpectedBackendRequests,
    maxDiffPixelRatio: 0.03,
  });

  expect(result.referenceSize).toEqual([853, 1942]);
  expect(result.actualSize).toEqual([853, 1942]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBeLessThan(0.03);
  expect(result.finalResult).toBe('passed');
});

test('prototype 10 keyboard filters stories and opens the selected detail content', async ({
  page,
}) => {
  const runtime = observeRuntime(page);
  const selectedTitle = '全市固定资产投资保持增长，重大项目建设加快推进';

  await page.setViewportSize({ width: 853, height: 1942 });
  await openPrototypeScene(page, '10-news-feed');

  const economicTab = page.getByRole('tab', { name: '经济运行', exact: true });
  await economicTab.focus();
  await expect(economicTab).toBeFocused();
  await economicTab.press('Enter');
  await expect(
    page.getByText('上半年全市规上工业增加值同比增长10.2%', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(selectedTitle, { exact: true })).toHaveCount(0);

  const allTab = page.getByRole('tab', { name: '全部', exact: true });
  await allTab.focus();
  await expect(allTab).toBeFocused();
  await allTab.press('Space');

  const selectedStory = page.getByRole('button', {
    name: `查看新闻：${selectedTitle}`,
    exact: true,
  });
  await expect(selectedStory).toHaveAttribute('tabindex', '0');
  await selectedStory.focus();
  await expect(selectedStory).toBeFocused();
  await selectedStory.press('Enter');

  await expect(page).toHaveURL(/\/pages\/region\/news-detail\?/);
  const detailUrl = new URL(page.url());
  expect(detailUrl.pathname).toBe('/pages/region/news-detail');
  expect(detailUrl.searchParams.get('newsId')).toBe('news-fixed-investment');
  expect(detailUrl.searchParams.get('prototypeScene')).toBe('economic-news');
  await expect(page.getByText(selectedTitle, { exact: true })).toBeVisible();

  expect(runtime.consoleErrors).toEqual([]);
  expect(runtime.unexpectedBackendRequests).toEqual([]);
});
