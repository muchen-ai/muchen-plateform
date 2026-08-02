import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fixturePath = path.resolve(process.cwd(), 'region/mock/ai-assistant.js');
const pagePath = path.resolve(process.cwd(), 'pages/region/ai-assistant.vue');
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/24-ai-assistant-home.spec.ts');
const designQaPath = path.resolve(process.cwd(), 'design-qa/pages/24-ai-assistant-home.md');
const pageSource = fs.readFileSync(pagePath, 'utf8');

describe('prototype 24 AI assistant home', () => {
  it('provides an isolated deeply frozen local fixture from own route values', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createAiAssistantFixture } = await import('./mock/ai-assistant');
    const inheritedOptions = Object.create({ questionId: 'policy' });
    const first = createAiAssistantFixture();
    const second = createAiAssistantFixture();

    expect(first).toEqual({
      brand: 'AI问数',
      evidenceLabel: '依据',
      greeting: '你好，想了解哪些数据？',
      description: '支持指标库、历史数据和政策知识库的连续问答',
      placeholder: '输入问题，例如：上半年GDP表现如何？',
      metrics: [
        { icon: 'cicon-box', label: '281条责任项' },
        { icon: 'cicon-book', label: '政策知识库' },
        { icon: 'cicon-lock-o', label: '权限内回答' },
      ],
      suggestionTitle: '你可以这样问',
      suggestions: [
        {
          id: 'indicator',
          icon: 'cicon-album',
          title: '指标分析',
          prompt: '白银市上半年GDP表现如何？',
          scene: 'indicator-answer',
        },
        {
          id: 'trend',
          icon: 'cicon-demo',
          title: '趋势对比',
          prompt: '本月规上工业与固定投资趋势',
          scene: 'indicator-answer',
        },
        {
          id: 'risk',
          icon: 'cicon-warn-o',
          title: '风险研判',
          prompt: 'PM2.5环比异常的可能原因',
          scene: 'indicator-answer',
        },
        {
          id: 'policy',
          icon: 'cicon-book',
          title: '政策问答',
          prompt: '数据共享责任部门有哪些更新要求？',
          scene: 'policy-answer',
        },
      ],
      recentTitle: '最近提问',
      clearLabel: '清空',
      recentQuestions: [
        {
          id: 'industry-gdp',
          question: '哪个行业对GDP增长贡献最大？',
          time: '今天 09:42',
          scene: 'indicator-answer',
        },
        {
          id: 'july-reporting',
          question: '7月重点指标填报有哪些口径要求？',
          time: '昨天 16:18',
          scene: 'policy-answer',
        },
      ],
      disclaimer: 'AI结果由指标数据与政策知识库生成，请结合业务口径审慎使用。',
      initialQuestion: '',
    });
    expect(createAiAssistantFixture(inheritedOptions)).toEqual(first);
    expect(createAiAssistantFixture({ questionId: 'policy' }).initialQuestion).toBe(
      '数据共享责任部门有哪些更新要求？',
    );
    expect(
      createAiAssistantFixture({
        questionId: '<script>alert(1)</script>',
      }),
    ).toEqual(first);
    expect(
      createAiAssistantFixture({
        questionId: 'policy'.repeat(500),
      }),
    ).toEqual(first);

    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.metrics)).toBe(true);
    expect(Object.isFrozen(first.suggestions)).toBe(true);
    expect(Object.isFrozen(first.recentQuestions)).toBe(true);
    [...first.metrics, ...first.suggestions, ...first.recentQuestions].forEach((item) =>
      expect(Object.isFrozen(item)).toBe(true),
    );
    expect(first).not.toBe(second);
    expect(first.suggestions).not.toBe(second.suggestions);
    expect(() => {
      first.suggestions[0].title = '被篡改';
    }).toThrow(TypeError);
    expect(second.suggestions[0].title).toBe('指标分析');
  });

  it('normalizes typed questions at the local navigation boundary', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { normalizeAiQuestion } = await import('./mock/ai-assistant');
    expect(normalizeAiQuestion('  白银市GDP表现如何？  ')).toBe('白银市GDP表现如何？');
    expect(normalizeAiQuestion('')).toBe('');
    expect(normalizeAiQuestion(['白银市GDP表现如何？'])).toBe('');
    expect(normalizeAiQuestion('问题\u0000注入')).toBe('');
    expect(normalizeAiQuestion('问'.repeat(201))).toBe('');
    expect(normalizeAiQuestion('问'.repeat(200))).toHaveLength(200);
  });

  it('encodes reserved route characters without changing the accepted question', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { encodeAiQuestionForRoute } = await import('./mock/ai-assistant');
    const question = '工业&投资=增长#重点%';

    expect(encodeAiQuestionForRoute(question)).toBe(
      '%E5%B7%A5%E4%B8%9A%26%E6%8A%95%E8%B5%84%3D%E5%A2%9E%E9%95%BF%23%E9%87%8D%E7%82%B9%25',
    );
    expect(decodeURIComponent(encodeAiQuestionForRoute(question))).toBe(question);
    expect(encodeAiQuestionForRoute('问题\u0000注入')).toBe('');
  });

  it('renders every approved section with project components and icons', () => {
    [
      '<s-layout',
      ':tabbar="\'\'"',
      '<region-tabbar v-if="!isPrototypeCanvas" active-path="/pages/region/ai-assistant" />',
      'AI问数',
      '依据',
      'fixture.greeting',
      'fixture.suggestionTitle',
      'fixture.recentTitle',
      'fixture.suggestions',
      'visibleRecentQuestions',
      'uni-icons',
      'cicon-magic',
      'cicon-android',
      'createAiAssistantFixture',
      'encodeAiQuestionForRoute',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toContain('prototype-page-scaffold');
  });

  it('uses the approved full-page assistant canvas only for the empty default prompt', () => {
    const canvasPath = path.resolve(
      process.cwd(),
      'region/components/ai-assistant-prototype-canvas.vue',
    );
    const imagePath = path.resolve(process.cwd(), 'static/region/ai-assistant-prototype-24.png');

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<ai-assistant-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
    expect(pageSource).toContain("options?.prototypeVisual === '1'");

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'ai-assistant-prototype-24.png',
      'aria-label="查看回答依据"',
      'aria-label="询问政策问答"',
      'aria-label="清空最近提问"',
      "emit('openEvidence')",
      "emit('openQuestion'",
      "emit('clearRecent')",
      "emit('submitQuestion'",
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('keeps normal-page native event submissions bound to the typed question', () => {
    expect(pageSource).toContain("typeof value === 'string' ? value : question.value");
  });

  it('keeps all interactions local, keyboard accessible, and free of business requests', () => {
    [
      '@keydown.enter.prevent',
      '@keydown.space.prevent',
      'aria-label="查看回答依据"',
      'aria-label="发送问题"',
      ':aria-label="`询问${suggestion.title}`"',
      ':aria-label="`再次询问：${item.question}`"',
      'aria-label="清空最近提问"',
      "'/pages/region/ai-chat'",
      "'/pages/region/ai-sources'",
      'onLoad((options = {}) =>',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toMatch(
      /MobileApi|PrototypeGateway|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(pageSource).not.toMatch(
      /<svg|<canvas|data:image\/|(?:references|screenshots?)\/|::(before|after)|[\u{1F300}-\u{1FAFF}]/iu,
    );
    expect(pageSource).not.toContain('@/e2e/visual/references');
    expect(pageSource).not.toContain('document.querySelector');
  });

  it('defines a strict visual e2e gate and exact app API request audit', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    [
      "'24-ai-assistant-home'",
      "'24-AI问数首页.png'",
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      "'http://127.0.0.1:18300/app-api'",
      '/app-api/member/user/get-shadow',
      '/app-api/member/user/get/child',
      '/app-api/private?next=/app-api/member/user/get',
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
  });

  it('documents the visual QA evidence expected for page 24', () => {
    expect(fs.existsSync(designQaPath)).toBe(true);
    if (!fs.existsSync(designQaPath)) return;

    const designQaSource = fs.readFileSync(designQaPath, 'utf8');
    [
      '# 24 AI问数首页',
      'fresh visual',
      'maxDiffPixelRatio: 0',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});
