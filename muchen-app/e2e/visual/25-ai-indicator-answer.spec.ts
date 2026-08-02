import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';
import { comparePrototypeImages } from '../helpers/visual-compare';

const frameworkApiAllowlist = new Set(['/app-api/member/user/get']);
const prototypeOrigin = 'http://127.0.0.1:18300';
const isUnexpectedBackendRequest = (url: string) => {
  const parsedUrl = new URL(url);
  const pathname = parsedUrl.pathname;
  const isAppApiPath = pathname === '/app-api' || pathname.startsWith('/app-api/');
  return (
    isAppApiPath &&
    (parsedUrl.origin !== prototypeOrigin || !frameworkApiAllowlist.has(pathname))
  );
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

const pressKeyboardKey = async (page: Page, key: 'Enter' | 'Space') => {
  if (key === 'Enter') {
    await page.keyboard.press('Enter');
    return;
  }
  await page.keyboard.press('Space');
};

test('prototype 25 audits exact app API pathnames', () => {
  const cases = [
    ['http://127.0.0.1:18300/app-api/member/user/get', false],
    ['http://127.0.0.1:18300/app-api/member/user/get?scope=profile', false],
    ['http://127.0.0.1:18300/app-api', true],
    ['http://127.0.0.1:18300/app-api/member/user/get-shadow', true],
    ['http://127.0.0.1:18300/app-api/member/user/get/child', true],
    ['http://127.0.0.1:18300/app-api/private?next=/app-api/member/user/get', true],
    ['http://127.0.0.1:18300/app-api/member/user/get?next=/app-api/private', false],
    ['https://outside.example/app-api/member/user/get', true],
    ['http://127.0.0.1:18300/public?next=/app-api/member/user/get-shadow', false],
  ] as const;

  cases.forEach(([url, unexpected]) => {
    expect(isUnexpectedBackendRequest(url), url).toBe(unexpected);
  });
});

test('prototype 25 AI indicator answer matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '25-ai-indicator-answer');

  await expect(page.locator('.ai-indicator-answer-prototype-canvas')).toBeVisible();
  await expect(page.getByText('AI问数', { exact: true })).toBeVisible();
  await expect(page.getByText('白银市上半年GDP表现如何？', { exact: true })).toBeVisible();
  await expect(page.getByText('综合结论', { exact: true })).toBeVisible();
  await expect(page.getByText('可信度96%', { exact: true })).toBeVisible();
  await expect(page.getByText('1,258.4亿', { exact: true })).toBeVisible();
  await expect(page.getByText('查看 6 条回答依据', { exact: true })).toBeVisible();
  await expect(page.getByText('继续追问', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^继续追问：/ })).toHaveCount(2);

  const capturePath = testInfo.outputPath('25-ai-indicator-answer.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '25-ai-indicator-answer',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/25-AI问数-指标分析回答.png',
    ),
    actualPath: capturePath,
    referenceName: '25-AI问数-指标分析回答.png',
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

test('prototype 25 accepts only a safe own route question without backend traffic', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '25-ai-indicator-answer');

  const route = new URL(page.url());
  route.searchParams.set('question', encodeURIComponent('规上工业&投资=增长#重点%'));
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  await expect(page.getByText('规上工业&投资=增长#重点%', { exact: true })).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});

test('prototype 25 visible controls remain local with real Enter and Space', async ({ page }) => {
  test.setTimeout(120_000);
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });

  const scenarios = [
    {
      label: '返回',
      destination: /\/pages\/region\/ai-assistant\?.*prototypeScene=home/,
    },
    {
      label: '查看回答依据',
      destination: /\/pages\/region\/ai-sources\?.*prototypeScene=indicator/,
    },
    {
      label: '继续追问：哪个行业贡献最大？',
      destination: /\/pages\/region\/ai-chat\?.*prototypeScene=follow-up/,
    },
    {
      label: '继续追问：与去年同期相比有哪些变化？',
      destination: /\/pages\/region\/ai-chat\?.*prototypeScene=follow-up/,
    },
  ] as const;

  for (const scenario of scenarios) {
    for (const key of ['Enter', 'Space'] as const) {
      await openPrototypeScene(page, '25-ai-indicator-answer');
      const origin = new URL(page.url()).origin;
      const historyLength = await page.evaluate(() => window.history.length);
      await page.getByRole('button', { name: scenario.label, exact: true }).focus();
      await pressKeyboardKey(page, key);
      await expect(page).toHaveURL(scenario.destination);
      expect(new URL(page.url()).origin).toBe(origin);
      expect(await page.evaluate(() => window.history.length)).toBe(historyLength + 1);
    }
  }

  for (const key of ['Enter', 'Space'] as const) {
    await openPrototypeScene(page, '25-ai-indicator-answer');
    const origin = new URL(page.url()).origin;
    const historyLength = await page.evaluate(() => window.history.length);
    await page.getByRole('textbox').fill('分析三产贡献');
    await page.getByRole('button', { name: '发送追问' }).focus();
    await pressKeyboardKey(page, key);
    await expect(page).toHaveURL(/\/pages\/region\/ai-chat\?.*prototypeScene=follow-up/);
    expect(new URL(page.url()).origin).toBe(origin);
    expect(await page.evaluate(() => window.history.length)).toBe(historyLength + 1);
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 25 safely sends reserved characters from the composer with Enter', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '25-ai-indicator-answer');
  const prototypeOrigin = new URL(page.url()).origin;
  const question = '工业&投资=增长#重点%';

  await page.getByRole('textbox').fill(question);
  await page.getByRole('textbox').press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/ai-chat(?:\?|$)/);

  const destination = new URL(page.url());
  expect(destination.origin).toBe(prototypeOrigin);
  expect(destination.searchParams.get('prototypeScene')).toBe('follow-up');
  const transportedQuestion = destination.searchParams.get('question');
  expect(transportedQuestion).toBe(encodeURIComponent(question));
  expect(decodeURIComponent(transportedQuestion ?? '')).toBe(question);
  expect(destination.searchParams.get('投资')).toBeNull();
  expect(destination.hash).toBe('');
  expectCleanDiagnostics(diagnostics);
});
