import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fixturePath = path.resolve(process.cwd(), 'region/mock/ai-chat.js');
const pagePath = path.resolve(process.cwd(), 'pages/region/ai-chat.vue');
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/25-ai-indicator-answer.spec.ts');
const designQaPath = path.resolve(process.cwd(), 'design-qa/pages/25-ai-indicator-answer.md');
const pageSource = fs.readFileSync(pagePath, 'utf8');

describe('prototype 25 AI indicator answer', () => {
  it('provides an isolated, deeply frozen local indicator-answer fixture', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createAiChatFixture } = await import('./mock/ai-chat');
    const inheritedOptions = Object.create({
      prototypeScene: 'indicator-answer',
      question: encodeURIComponent('被继承的问题'),
    });
    const first = createAiChatFixture();
    const second = createAiChatFixture();

    expect(first).toEqual({
      scene: 'indicator-answer',
      header: {
        title: 'AI问数',
        subtitle: '指标数据 × 政策知识库',
        connection: 'MCP已连接',
      },
      question: '白银市上半年GDP表现如何？',
      answer: {
        title: '综合结论',
        confidence: '可信度96%',
        summary: {
          prefix: '2026年上半年白银市地区生产总值为',
          gdp: '1,258.4亿元',
          middle: '，同比增长',
          growth: '6.8%',
          suffix: '，高于全省平均0.6个百分点，位列全省第4。',
        },
        stats: [
          { label: 'GDP', value: '1,258.4亿' },
          { label: '同比', value: '+6.8%' },
          { label: '全省排名', value: '第4' },
        ],
        chart: {
          yLabels: ['8', '6', '4', '2', '0'],
          labels: ['25Q1', '25Q2', '25Q3', '25Q4', '26Q1', '26Q2'],
          values: [5.4, 5.7, 5.9, 6.1, 6.3, 6.8],
        },
        insights: [
          '工业投资与重大项目形成增长支撑',
          '第二产业贡献2.6个百分点',
          '固定资产投资增速连续两月回落，需关注',
        ],
        evidenceLabel: '查看 6 条回答依据',
      },
      suggestionTitle: '继续追问',
      suggestions: [
        { id: 'industry', label: '哪个行业贡献最大？' },
        { id: 'year-over-year', label: '与去年同期相比有哪些变化？' },
      ],
      composer: { placeholder: '继续追问...' },
    });
    expect(createAiChatFixture(inheritedOptions)).toEqual(first);
    expect(
      createAiChatFixture({
        prototypeScene: 'indicator-answer',
        question: encodeURIComponent('规上工业&投资=增长#重点%'),
      }).question,
    ).toBe('规上工业&投资=增长#重点%');

    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.header)).toBe(true);
    expect(Object.isFrozen(first.answer)).toBe(true);
    expect(Object.isFrozen(first.answer.summary)).toBe(true);
    expect(Object.isFrozen(first.answer.stats)).toBe(true);
    expect(Object.isFrozen(first.answer.chart)).toBe(true);
    expect(Object.isFrozen(first.answer.chart.labels)).toBe(true);
    expect(Object.isFrozen(first.answer.chart.values)).toBe(true);
    expect(Object.isFrozen(first.answer.insights)).toBe(true);
    expect(Object.isFrozen(first.suggestions)).toBe(true);
    expect(Object.isFrozen(first.composer)).toBe(true);
    [...first.answer.stats, ...first.suggestions].forEach((item) =>
      expect(Object.isFrozen(item)).toBe(true),
    );
    expect(first).not.toBe(second);
    expect(first.answer).not.toBe(second.answer);
    expect(first.suggestions).not.toBe(second.suggestions);
    expect(() => {
      first.answer.stats[0].value = '被篡改';
    }).toThrow(TypeError);
    expect(second.answer.stats[0].value).toBe('1,258.4亿');
  });

  it('normalizes and safely transports follow-up questions', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { normalizeAiChatQuestion, encodeAiChatQuestionForRoute } = await import(
      './mock/ai-chat'
    );
    const reserved = '工业&投资=增长#重点%';

    expect(normalizeAiChatQuestion('  白银市GDP表现如何？  ')).toBe(
      '白银市GDP表现如何？',
    );
    expect(normalizeAiChatQuestion(['白银市GDP'])).toBe('');
    expect(normalizeAiChatQuestion('问题\u0000注入')).toBe('');
    expect(normalizeAiChatQuestion('问'.repeat(201))).toBe('');
    expect(normalizeAiChatQuestion('问'.repeat(200))).toHaveLength(200);
    expect(encodeAiChatQuestionForRoute(reserved)).toBe(encodeURIComponent(reserved));
    expect(decodeURIComponent(encodeAiChatQuestionForRoute(reserved))).toBe(reserved);
  });

  it('rejects malformed, inherited, oversized, and non-indicator route values', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createAiChatFixture } = await import('./mock/ai-chat');
    const fallback = createAiChatFixture();

    expect(createAiChatFixture({ question: '%' })).toEqual(fallback);
    expect(createAiChatFixture({ question: '%E0%A4%A' })).toEqual(fallback);
    expect(createAiChatFixture({ question: encodeURIComponent('问题\u0000注入') })).toEqual(
      fallback,
    );
    expect(createAiChatFixture({ question: '问'.repeat(2049) })).toEqual(fallback);
    expect(createAiChatFixture({ question: ['白银市GDP'] })).toEqual(fallback);
    expect(createAiChatFixture({ prototypeScene: 'policy-answer' }).scene).toBe(
      'indicator-answer',
    );
  });

  it('renders the approved answer structure without prototype-image shortcuts', () => {
    [
      '<s-layout',
      'navbar="none"',
      'fixture.header.title',
      'fixture.question',
      'fixture.answer.title',
      'fixture.answer.confidence',
      'fixture.answer.stats',
      'fixture.answer.chart.labels',
      'fixture.answer.insights',
      'fixture.answer.evidenceLabel',
      'fixture.suggestions',
      'fixture.composer.placeholder',
      'createAiChatFixture',
      'cicon-android',
      'uni-icons',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toContain('prototype-page-scaffold');
    expect(pageSource).not.toMatch(
      /<svg|<canvas|data:image\/|(?:references|screenshots?)\/|background-image\s*:\s*url/i,
    );
  });

  it('keeps every visible action keyboard accessible, local, and request free', () => {
    [
      'aria-label="返回"',
      'aria-label="查看回答依据"',
      ':aria-label="`继续追问：${suggestion.label}`"',
      'aria-label="发送追问"',
      '@keydown.enter.stop.prevent',
      '@keydown.space.stop.prevent',
      "'/pages/region/ai-assistant'",
      "'/pages/region/ai-sources'",
      "'/pages/region/ai-chat'",
      "prototypeScene: 'follow-up'",
      '@confirm="submitFollowUp"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toMatch(
      /MobileApi|PrototypeGateway|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(pageSource).not.toContain('document.querySelector');
  });

  it('defines strict visual, diagnostics, keyboard, and QA evidence gates', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    expect(fs.existsSync(designQaPath)).toBe(true);
    if (!fs.existsSync(e2ePath) || !fs.existsSync(designQaPath)) return;

    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    const designQaSource = fs.readFileSync(designQaPath, 'utf8');
    [
      "'25-ai-indicator-answer'",
      "'25-AI问数-指标分析回答.png'",
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      "'http://127.0.0.1:18300/app-api'",
      '/app-api/member/user/get-shadow',
      '/app-api/member/user/get/child',
      '/app-api/private?next=/app-api/member/user/get',
      "'https://outside.example/app-api/member/user/get'",
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      'window.history.length',
      'maxDiffPixelRatio: 0.0299',
      'expect(result.diffPixelRatio).toBeLessThan(0.0299)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
    [
      '# 25 AI问数-指标分析回答',
      'fresh visual',
      '0.0299',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});
