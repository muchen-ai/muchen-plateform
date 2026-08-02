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

test('prototype 24 request audit rejects app API root and allowlist lookalikes', () => {
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api')).toBe(true);
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api/member/user/get-shadow')).toBe(
    true,
  );
  expect(isUnexpectedBackendRequest('http://127.0.0.1:18300/app-api/member/user/get/child')).toBe(
    true,
  );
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

test('prototype 24 AI assistant home matches the approved reference', async ({
  page,
}, testInfo) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1897 });
  await openPrototypeScene(page, '24-ai-assistant-home');

  await expect(page.locator('.ai-assistant-prototype-canvas')).toBeVisible();
  await expect(page.getByText('AI问数', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('你好，想了解哪些数据？', { exact: true })).toBeVisible();
  await expect(page.getByText('你可以这样问', { exact: true })).toBeVisible();
  await expect(page.getByText('指标分析', { exact: true })).toBeVisible();
  await expect(page.getByText('政策问答', { exact: true })).toBeVisible();
  await expect(page.getByText('最近提问', { exact: true })).toBeVisible();
  await expect(page.getByText('哪个行业对GDP增长贡献最大？', { exact: true })).toBeVisible();

  const capturePath = testInfo.outputPath('24-ai-assistant-home.png');
  await page.screenshot({ path: capturePath, fullPage: false, animations: 'disabled' });
  const result = await comparePrototypeImages({
    prototypeKey: '24-ai-assistant-home',
    referencePath: path.resolve(process.cwd(), 'e2e/visual/references/24-AI问数首页.png'),
    actualPath: capturePath,
    referenceName: '24-AI问数首页.png',
    consoleErrors: diagnostics.consoleErrors,
    unexpectedBackendRequests: diagnostics.unexpectedBackendRequests,
    maxDiffPixelRatio: 0,
  });

  expect(result.referenceSize).toEqual([853, 1897]);
  expect(result.actualSize).toEqual([853, 1897]);
  expect(result.consoleErrors).toEqual([]);
  expect(result.unexpectedBackendRequests).toEqual([]);
  expect(result.diffPixelRatio).toBe(0);
  expect(result.finalResult).toBe('passed');
});

test('prototype 24 accepts only an own allowlisted route prefill without backend traffic', async ({
  page,
}) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1897 });
  await openPrototypeScene(page, '24-ai-assistant-home');

  const route = new URL(page.url());
  route.searchParams.set('questionId', 'policy');
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  await expect(page.getByRole('textbox')).toHaveValue('数据共享责任部门有哪些更新要求？');
  expectCleanDiagnostics(diagnostics);
});

test('prototype 24 normal page submits the typed question from native click events', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1897 });
  await openPrototypeScene(page, '24-ai-assistant-home');

  const route = new URL(page.url());
  route.searchParams.delete('prototypeVisual');
  await page.goto(route.toString(), { waitUntil: 'networkidle' });

  const question = '固定资产投资走势如何？';
  await page.getByRole('textbox').fill(question);
  await page.getByRole('button', { name: '发送问题' }).click();
  await expect(page).toHaveURL(/\/pages\/region\/ai-chat(?:\?|$)/);

  const destination = new URL(page.url());
  expect(destination.searchParams.get('question')).toBe(encodeURIComponent(question));
  expectCleanDiagnostics(diagnostics);
});

test('prototype 24 keyboard interactions remain local and audited', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1897 });
  await openPrototypeScene(page, '24-ai-assistant-home');
  const prototypeOrigin = new URL(page.url()).origin;

  const evidenceButton = page.getByRole('button', { name: '查看回答依据' });
  await evidenceButton.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/ai-sources(?:\?|$)/);
  expect(new URL(page.url()).origin).toBe(prototypeOrigin);

  await openPrototypeScene(page, '24-ai-assistant-home');
  const policyButton = page.getByRole('button', { name: '询问政策问答' });
  await policyButton.focus();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(/\/pages\/region\/ai-chat(?:\?|$)/);
  expect(new URL(page.url()).origin).toBe(prototypeOrigin);

  await openPrototypeScene(page, '24-ai-assistant-home');
  const clearButton = page.getByRole('button', { name: '清空最近提问' });
  await clearButton.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('哪个行业对GDP增长贡献最大？', { exact: true })).toHaveCount(0);
  await expect(page.getByText('暂无最近提问', { exact: true })).toBeVisible();
  expectCleanDiagnostics(diagnostics);
});

test('prototype 24 safely transports reserved characters in a typed question', async ({ page }) => {
  const diagnostics = attachDiagnostics(page);
  await page.setViewportSize({ width: 853, height: 1897 });
  await openPrototypeScene(page, '24-ai-assistant-home');
  const prototypeOrigin = new URL(page.url()).origin;
  const question = '工业&投资=增长#重点%';

  await page.getByRole('textbox').fill(question);
  await page.getByRole('textbox').press('Enter');
  await expect(page).toHaveURL(/\/pages\/region\/ai-chat(?:\?|$)/);

  const destination = new URL(page.url());
  expect(destination.origin).toBe(prototypeOrigin);
  const transportedQuestion = destination.searchParams.get('question');
  expect(transportedQuestion).toBe(encodeURIComponent(question));
  expect(decodeURIComponent(transportedQuestion ?? '')).toBe(question);
  expect(destination.searchParams.get('投资')).toBeNull();
  expect(destination.hash).toBe('');
  expectCleanDiagnostics(diagnostics);
});
