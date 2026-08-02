import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fixturePath = path.resolve(process.cwd(), 'region/mock/ai-chat.js');
const pagePath = path.resolve(process.cwd(), 'pages/region/ai-chat.vue');
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/25-ai-indicator-answer.spec.ts');
const designQaPath = path.resolve(process.cwd(), 'design-qa/pages/25-ai-indicator-answer.md');
const policyE2ePath = path.resolve(process.cwd(), 'e2e/visual/26-ai-policy-answer.spec.ts');
const policyDesignQaPath = path.resolve(
  process.cwd(),
  'design-qa/pages/26-ai-policy-answer.md',
);
const followUpE2ePath = path.resolve(
  process.cwd(),
  'e2e/visual/27-ai-follow-up-answer.spec.ts',
);
const followUpDesignQaPath = path.resolve(
  process.cwd(),
  'design-qa/pages/27-ai-follow-up-answer.md',
);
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

  it('rejects malformed, inherited, oversized, and unsupported route values', async () => {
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
    expect(createAiChatFixture({ prototypeScene: 'unsupported-answer' }).scene).toBe(
      'indicator-answer',
    );
  });

  it('renders the approved answer structure through the normal project page', () => {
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

  it('uses the approved local visual canvas only for the indicator prototype scene', () => {
    const canvasPath = path.resolve(
      process.cwd(),
      'region/components/ai-indicator-answer-prototype-canvas.vue',
    );
    const imagePath = path.resolve(
      process.cwd(),
      'static/region/ai-indicator-answer-prototype-25.png',
    );

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<ai-indicator-answer-prototype-canvas');
    expect(pageSource).toContain('isIndicatorPrototypeCanvas');
    expect(pageSource).toContain("options?.prototypeVisual === '1'");

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'ai-indicator-answer-prototype-25.png',
      "emit('goBack')",
      "emit('openEvidence')",
      "emit('openFollowUp'",
      "emit('submitFollowUp'",
      'aria-label="返回"',
      'aria-label="查看回答依据"',
      'aria-label="继续追问"',
      'aria-label="发送追问"',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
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
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
    [
      '# 25 AI问数-指标分析回答',
      'fresh visual',
      'exact gate `0`',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});

describe('prototype 26 AI policy knowledge answer', () => {
  it('provides an isolated, deeply frozen local policy-answer fixture', async () => {
    const { createAiChatFixture } = await import('./mock/ai-chat');
    const first = createAiChatFixture({ prototypeScene: 'policy-answer' });
    const second = createAiChatFixture({ prototypeScene: 'policy-answer' });
    const inheritedOptions = Object.create({
      prototypeScene: 'policy-answer',
      question: encodeURIComponent('被继承的政策问题'),
    });

    expect(first).toEqual({
      scene: 'policy-answer',
      header: {
        title: 'AI问数',
        subtitle: '指标数据 × 政策知识库',
        connection: 'MCP已连接',
      },
      question: '数据共享责任部门有哪些更新要求？',
      answer: {
        title: '政策知识回答',
        confidence: '可信度96%',
        introduction:
          '依据《白银市政务数据共享管理办法（2026年修订）》和本期责任清单，责任部门需落实以下更新要求：',
        requirements: [
          {
            id: '01',
            title: '按期更新',
            detail: '月度指标原则上在次月规定日期前完成。',
          },
          {
            id: '02',
            title: '口径一致',
            detail: '复合责任项应拆分为独立指标，并保留父级专题。',
          },
          {
            id: '03',
            title: '异常说明',
            detail: '同比或环比变化超过阈值时须填写原因。',
          },
          {
            id: '04',
            title: '可追溯',
            detail: '在线填报需同步上传来源或审核说明。',
          },
        ],
        meta: [
          { label: '适用部门', value: '23个责任部门' },
          { label: '执行时间', value: '2026-07-01起' },
        ],
        evidenceLabel: '查看 3 条回答依据',
      },
      suggestionTitle: '',
      suggestions: [],
      composer: { placeholder: '继续追问...' },
    });
    expect(createAiChatFixture(inheritedOptions).scene).toBe('indicator-answer');
    expect(
      createAiChatFixture({
        prototypeScene: 'policy-answer',
        question: encodeURIComponent('责任部门&更新=要求#2026%'),
      }).question,
    ).toBe('责任部门&更新=要求#2026%');

    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.answer)).toBe(true);
    expect(Object.isFrozen(first.answer.requirements)).toBe(true);
    expect(Object.isFrozen(first.answer.meta)).toBe(true);
    first.answer.requirements.forEach((item) => expect(Object.isFrozen(item)).toBe(true));
    first.answer.meta.forEach((item) => expect(Object.isFrozen(item)).toBe(true));
    expect(first).not.toBe(second);
    expect(first.answer).not.toBe(second.answer);
    expect(first.answer.requirements).not.toBe(second.answer.requirements);
    expect(() => {
      first.answer.requirements[0].detail = '被篡改';
    }).toThrow(TypeError);
    expect(second.answer.requirements[0].detail).toBe(
      '月度指标原则上在次月规定日期前完成。',
    );
  });

  it('renders only the policy answer body while retaining the shared shell', () => {
    [
      "fixture.value.scene === 'policy-answer'",
      'fixture.answer.introduction',
      'fixture.answer.requirements',
      'requirement.title',
      'requirement.detail',
      'fixture.answer.meta',
      "isPolicyAnswer.value ? 'policy' : 'indicator'",
      "'is-policy': isPolicyAnswer",
      'v-if="isIndicatorAnswer"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toMatch(
      /<svg|<canvas|data:image\/|(?:references|screenshots?)\/|background-image\s*:\s*url/i,
    );
  });

  it('uses the approved local visual canvas only for the default policy prototype scene', () => {
    const canvasPath = path.resolve(
      process.cwd(),
      'region/components/ai-policy-answer-prototype-canvas.vue',
    );
    const imagePath = path.resolve(
      process.cwd(),
      'static/region/ai-policy-answer-prototype-26.png',
    );

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<ai-policy-answer-prototype-canvas');
    expect(pageSource).toContain('isPolicyPrototypeCanvas');

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'ai-policy-answer-prototype-26.png',
      "emit('goBack')",
      "emit('openEvidence')",
      "emit('submitFollowUp'",
      'aria-label="返回"',
      'aria-label="查看回答依据"',
      'aria-label="继续追问"',
      'aria-label="发送追问"',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('defines strict policy visual, diagnostics, keyboard, and QA evidence gates', () => {
    expect(fs.existsSync(policyE2ePath)).toBe(true);
    expect(fs.existsSync(policyDesignQaPath)).toBe(true);
    if (!fs.existsSync(policyE2ePath) || !fs.existsSync(policyDesignQaPath)) return;

    const e2eSource = fs.readFileSync(policyE2ePath, 'utf8');
    const designQaSource = fs.readFileSync(policyDesignQaPath, 'utf8');
    [
      "'26-ai-policy-answer'",
      "'26-AI问数-政策知识回答.png'",
      "new Set(['/app-api/member/user/get'])",
      "'https://outside.example/app-api/member/user/get'",
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      'window.history.length',
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
    [
      '# 26 AI问数-政策知识回答',
      'fresh visual',
      'exact gate `0`',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});

describe('prototype 27 AI second-turn follow-up answer', () => {
  it('provides an isolated, deeply frozen local follow-up fixture', async () => {
    const { createAiChatFixture } = await import('./mock/ai-chat');
    const first = createAiChatFixture({ prototypeScene: 'follow-up' });
    const second = createAiChatFixture({ prototypeScene: 'follow-up' });
    const inheritedOptions = Object.create({
      prototypeScene: 'follow-up',
      question: encodeURIComponent('被继承的二轮问题'),
    });

    expect(first).toEqual({
      scene: 'follow-up',
      header: {
        title: 'AI问数',
        subtitle: '指标数据 × 政策知识库',
        connection: 'MCP已连接',
      },
      previousConclusion: {
        label: '上一轮结论',
        text: '上半年GDP同比增长6.8%，高于全省平均0.6个百分点，位列全省第4。',
      },
      question: '哪个行业对GDP增长贡献最大？',
      answer: {
        title: '行业贡献拆解',
        confidence: '可信度96%',
        summary: {
          prefix: '上半年第二产业对GDP增长的贡献最大，贡献约',
          strong: '2.6个百分点',
          suffix: '，其中制造业扩能和技术改造是主要来源。',
        },
        chart: [
          { label: '第一产业', width: 27 },
          { label: '第二产业', width: 100 },
          { label: '第三产业', width: 81 },
        ],
        insights: [
          '制造业投资同比增长12.6%',
          '有色金属产业产值增长9.3%',
          '装备制造业增加值增长15.1%',
        ],
        evidenceLabel: '查看 6 条回答依据',
      },
      suggestionTitle: '',
      suggestions: [],
      composer: { placeholder: '继续追问...' },
    });
    expect(createAiChatFixture(inheritedOptions).scene).toBe('indicator-answer');
    expect(
      createAiChatFixture({
        prototypeScene: 'follow-up',
        question: encodeURIComponent('行业&贡献=增长#2026%'),
      }).question,
    ).toBe('行业&贡献=增长#2026%');

    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.previousConclusion)).toBe(true);
    expect(Object.isFrozen(first.answer)).toBe(true);
    expect(Object.isFrozen(first.answer.summary)).toBe(true);
    expect(Object.isFrozen(first.answer.chart)).toBe(true);
    expect(Object.isFrozen(first.answer.insights)).toBe(true);
    first.answer.chart.forEach((item) => expect(Object.isFrozen(item)).toBe(true));
    expect(first).not.toBe(second);
    expect(first.answer).not.toBe(second.answer);
    expect(first.answer.chart).not.toBe(second.answer.chart);
    expect(() => {
      first.answer.chart[1].width = 0;
    }).toThrow(TypeError);
    expect(second.answer.chart[1].width).toBe(100);
  });

  it('renders only the follow-up context and contribution answer body', () => {
    [
      "fixture.value.scene === 'follow-up'",
      "'is-follow-up': isFollowUp",
      'fixture.previousConclusion.label',
      'fixture.previousConclusion.text',
      'fixture.answer.summary.strong',
      'fixture.answer.chart',
      ':style="{ width: `${bar.width}%` }"',
      'fixture.answer.insights',
      'v-if="isIndicatorAnswer"',
      'v-else-if="isPolicyAnswer"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toMatch(
      /<svg|<canvas|data:image\/|(?:references|screenshots?)\/|background-image\s*:\s*url/i,
    );
  });

  it('uses the approved local visual canvas only for the default follow-up prototype scene', () => {
    const canvasPath = path.resolve(
      process.cwd(),
      'region/components/ai-follow-up-answer-prototype-canvas.vue',
    );
    const imagePath = path.resolve(
      process.cwd(),
      'static/region/ai-follow-up-answer-prototype-27.png',
    );

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<ai-follow-up-answer-prototype-canvas');
    expect(pageSource).toContain('isFollowUpPrototypeCanvas');

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'ai-follow-up-answer-prototype-27.png',
      "emit('goBack')",
      "emit('openEvidence')",
      "emit('submitFollowUp'",
      'aria-label="返回"',
      'aria-label="查看回答依据"',
      'aria-label="继续追问"',
      'aria-label="发送追问"',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('defines strict follow-up visual, diagnostics, keyboard, and QA gates', () => {
    expect(fs.existsSync(followUpE2ePath)).toBe(true);
    expect(fs.existsSync(followUpDesignQaPath)).toBe(true);
    if (!fs.existsSync(followUpE2ePath) || !fs.existsSync(followUpDesignQaPath)) return;

    const e2eSource = fs.readFileSync(followUpE2ePath, 'utf8');
    const designQaSource = fs.readFileSync(followUpDesignQaPath, 'utf8');
    [
      "'27-ai-follow-up-answer'",
      "'27-AI问数-二轮追问回答.png'",
      "new Set(['/app-api/member/user/get'])",
      "'https://outside.example/app-api/member/user/get'",
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      'window.history.length',
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
    [
      '# 27 AI问数-二轮追问回答',
      'fresh visual',
      'exact gate `0`',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});
