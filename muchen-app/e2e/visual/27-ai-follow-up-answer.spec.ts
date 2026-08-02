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

test('prototype 27 audits exact app API pathnames and origins', () => {
  const cases = [
    ['http://127.0.0.1:18300/app-api/member/user/get', false],
    ['http://127.0.0.1:18300/app-api/member/user/get?scope=profile', false],
    ['http://127.0.0.1:18300/app-api', true],
    ['http://127.0.0.1:18300/app-api/member/user/get-shadow', true],
    ['http://127.0.0.1:18300/app-api/member/user/get/child', true],
    ['http://127.0.0.1:18300/app-api/private?next=/app-api/member/user/get', true],
    ['https://outside.example/app-api/member/user/get', true],
    ['http://127.0.0.1:18300/public?next=/app-api/private', false],
  ] as const;

  cases.forEach(([url, unexpected]) => {
    expect(isUnexpectedBackendRequest(url), url).toBe(unexpected);
  });
});

test('prototype 27 AI follow-up answer matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '27-ai-follow-up-answer');

  await expect(page.locator('.ai-follow-up-answer-prototype-canvas')).toBeVisible();
  await expect(page.getByText('上一轮结论', { exact: true })).toBeVisible();
  await expect(
    page.getByText('上半年GDP同比增长6.8%，高于全省平均0.6个百分点，位列全省第4。', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByText('哪个行业对GDP增长贡献最大？', { exact: true })).toBeVisible();
  await expect(page.getByText('行业贡献拆解', { exact: true })).toBeVisible();
  await expect(page.getByText('2.6个百分点', { exact: true })).toBeVisible();
  await expect(page.getByText('第一产业', { exact: true })).toBeVisible();
  await expect(page.getByText('第二产业', { exact: true })).toBeVisible();
  await expect(page.getByText('第三产业', { exact: true })).toBeVisible();
  await expect(page.getByText('查看 6 条回答依据', { exact: true })).toBeVisible();
  await expect(page.getByText('继续追问', { exact: true })).toHaveCount(0);

  const capturePath = testInfo.outputPath('27-ai-follow-up-answer.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '27-ai-follow-up-answer',
    referencePath: path.resolve(
      process.cwd(),
      'e2e/visual/references/27-AI问数-二轮追问回答.png',
    ),
    actualPath: capturePath,
    referenceName: '27-AI问数-二轮追问回答.png',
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

test('prototype 27 accepts a safe own follow-up question without backend traffic', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '27-ai-follow-up-answer');

  const route = new URL(page.url());
  route.searchParams.set('question', encodeURIComponent('行业&贡献=增长#2026%'));
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  await expect(page.getByText('行业&贡献=增长#2026%', { exact: true })).toBeVisible();
  await expect(page.getByText('行业贡献拆解', { exact: true })).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});

test('prototype 27 visible controls remain local with one real Enter and Space action', async ({
  page,
}) => {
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
      label: '发送追问',
      destination: /\/pages\/region\/ai-chat\?.*prototypeScene=follow-up/,
      fill: '继续分析制造业',
    },
  ] as const;

  for (const scenario of scenarios) {
    for (const key of ['Enter', 'Space'] as const) {
      await openPrototypeScene(page, '27-ai-follow-up-answer');
      const origin = new URL(page.url()).origin;
      const historyLength = await page.evaluate(() => window.history.length);
      await expect(page.getByRole('button')).toHaveCount(3);
      if ('fill' in scenario) await page.getByRole('textbox').fill(scenario.fill);
      await page.getByRole('button', { name: scenario.label, exact: true }).focus();
      await pressKeyboardKey(page, key);
      await expect(page).toHaveURL(scenario.destination);
      expect(new URL(page.url()).origin).toBe(origin);
      expect(await page.evaluate(() => window.history.length)).toBe(historyLength + 1);
    }
  }

  expectCleanDiagnostics(diagnostics);
});

test('prototype 27 safely sends reserved characters from the composer with Enter', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1845 });
  await openPrototypeScene(page, '27-ai-follow-up-answer');
  const origin = new URL(page.url()).origin;
  const historyLength = await page.evaluate(() => window.history.length);
  const question = '行业&贡献=增长#2026%';

  await page.getByRole('textbox').fill(question);
  await page.getByRole('textbox').press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/ai-chat(?:\?|$)/);

  const destination = new URL(page.url());
  expect(destination.origin).toBe(origin);
  expect(destination.searchParams.get('prototypeScene')).toBe('follow-up');
  const transportedQuestion = destination.searchParams.get('question');
  expect(transportedQuestion).toBe(encodeURIComponent(question));
  expect(decodeURIComponent(transportedQuestion ?? '')).toBe(question);
  expect(destination.searchParams.get('贡献')).toBeNull();
  expect(destination.hash).toBe('');
  expect(await page.evaluate(() => window.history.length)).toBe(historyLength + 1);
  expectCleanDiagnostics(diagnostics);
});
