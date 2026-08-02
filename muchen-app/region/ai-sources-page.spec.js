import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const appRoot = process.cwd();
const fixturePath = path.resolve(appRoot, 'region/mock/ai-sources.js');
const pagePath = path.resolve(appRoot, 'pages/region/ai-sources.vue');
const e2ePath = path.resolve(appRoot, 'e2e/visual/28-ai-sources.spec.ts');
const designQaPath = path.resolve(appRoot, 'design-qa/pages/28-ai-sources.md');
const pageSource = fs.readFileSync(pagePath, 'utf8');
const fixtureSource = fs.existsSync(fixturePath) ? fs.readFileSync(fixturePath, 'utf8') : '';

describe('prototype 28 AI answer sources', () => {
  it('creates isolated deeply frozen fixtures from bounded own decoded route strings', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createAiSourcesFixture } = await import('./mock/ai-sources');
    const first = createAiSourcesFixture();
    const second = createAiSourcesFixture();
    const inherited = Object.create({
      prototypeScene: 'policy-answer',
      focusSourceId: 'gdp',
    });

    expect(first).toMatchObject({
      scene: 'indicator',
      header: {
        title: '回答依据',
        subtitle: '可追溯的数据与知识来源',
        confidence: '可信度96%',
      },
      summary: {
        title: '本次回答引用6条依据',
        subtitle: '4条指标数据 · 2条政策与统计口径',
      },
      notice: {
        title: '权限与脱敏说明',
      },
    });
    expect(first.sources).toHaveLength(6);
    expect(first.sources.map((source) => source.typeLabel)).toEqual([
      '指标数据',
      '指标数据',
      '指标数据',
      '指标数据',
      '政策资料',
      '政策口径',
    ]);
    expect(first.sources.map((source) => source.match)).toEqual([
      '匹配度 99%',
      '匹配度 97%',
      '匹配度 95%',
      '匹配度 94%',
      '匹配度 91%',
      '匹配度 89%',
    ]);
    expect(first.sources[0]).toMatchObject({
      id: 'gdp',
      title: '地区生产总值（2026年上半年）',
      meta: '市统计局 · 更新于07-26',
      destination: {
        path: '/pages/region/indicator-detail',
        query: {
          prototypeScene: 'regional-gdp',
          code: 'GDP',
        },
      },
    });
    expect(first.sources[4]).toMatchObject({
      id: 'economic-analysis',
      title: '白银市2026年上半年经济运行分析',
      meta: '市发展改革委 · 2026-07',
      destination: {
        path: '/pages/region/policy-detail',
        query: {
          prototypeScene: 'policy-source',
          sourceId: 'economic-analysis',
        },
      },
    });

    expect(createAiSourcesFixture(inherited)).toEqual(first);
    expect(
      createAiSourcesFixture({
        prototypeScene: encodeURIComponent('policy-answer'),
        focusSourceId: encodeURIComponent('gdp'),
      }),
    ).toMatchObject({
      scene: 'policy-answer',
      focusSourceId: 'gdp',
    });
    [
      { prototypeScene: '%E0%A4%A' },
      { prototypeScene: 'x'.repeat(129) },
      { prototypeScene: 'indicator%00' },
      { prototypeScene: 28 },
      { focusSourceId: '<script>' },
      { focusSourceId: 'x'.repeat(129) },
    ].forEach((options) => {
      expect(createAiSourcesFixture(options)).toEqual(first);
    });

    const frozenNodes = [
      first,
      first.header,
      first.summary,
      first.sources,
      ...first.sources,
      ...first.sources.map((source) => source.destination),
      ...first.sources.map((source) => source.destination.query),
      first.notice,
    ];
    frozenNodes.forEach((node) => expect(Object.isFrozen(node)).toBe(true));
    expect(first).not.toBe(second);
    expect(first.header).not.toBe(second.header);
    expect(first.sources).not.toBe(second.sources);
    expect(first.sources[0]).not.toBe(second.sources[0]);
    expect(first.sources[0].destination).not.toBe(second.sources[0].destination);
    expect(() => {
      first.sources[0].title = '被篡改';
    }).toThrow(TypeError);
    expect(second.sources[0].title).toBe('地区生产总值（2026年上半年）');
  });

  it('renders the approved evidence list with project components and keyboard handlers', () => {
    [
      '<s-layout',
      '<uni-icons',
      'cicon-safe-check-o',
      'cicon-lock-o',
      'ai-sources-header',
      'ai-sources-summary',
      'ai-sources-list',
      'ai-sources-notice',
      'createAiSourcesFixture',
      'aria-label="返回"',
      ':aria-label="`查看依据 ${source.title}`"',
      '@keydown.enter.stop.prevent',
      '@keydown.space.stop.prevent',
      '@tap="openSource(source)"',
      '/pages/region/ai-chat',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    ['cicon-box', 'cicon-book'].forEach((fragment) => expect(fixtureSource).toContain(fragment));
    expect(pageSource).not.toContain('prototype-page-scaffold');
  });

  it('uses the approved local visual canvas only for the default indicator evidence scene', () => {
    const canvasPath = path.resolve(
      appRoot,
      'region/components/ai-sources-prototype-canvas.vue',
    );
    const imagePath = path.resolve(
      appRoot,
      'static/region/ai-sources-prototype-28.png',
    );

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<ai-sources-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'ai-sources-prototype-28.png',
      "emit('goBack')",
      "emit('openSource'",
      'aria-label="返回"',
      ':aria-label="`查看依据 ${source.title}`"',
      '地区生产总值（2026年上半年）',
      '白银市2026年上半年经济运行分析',
      '地区生产总值核算制度',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('uses only local fixtures and rejects request or visual shortcuts', () => {
    expect(pageSource.split(/\r?\n/).length).toBeLessThanOrEqual(800);
    expect(pageSource).not.toMatch(
      /MobileApi|PrototypeGateway|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(pageSource).not.toMatch(
      /<svg|<canvas|data:image\/|(?:references|screenshots?)\/|::(before|after)|[\u{1F300}-\u{1FAFF}]/iu,
    );
    expect(pageSource).not.toContain('@/e2e/visual/references');
    expect(pageSource).not.toContain('document.querySelector');
  });

  it('defines a strict visual gate, exact request audit, and complete local keyboard navigation', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    [
      "'28-ai-answer-sources'",
      "'28-AI回答依据.png'",
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      '/app-api/member/user/get-shadow',
      '/app-api/member/user/get/child',
      '/app-api/private?next=/app-api/member/user/get',
      '/app-api/member/user/get?next=/app-api/private',
      '/public?next=/app-api/member/user/get-shadow',
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      'new URL(page.url()).origin',
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
  });

  it('documents fresh page-level QA evidence', () => {
    expect(fs.existsSync(designQaPath)).toBe(true);
    if (!fs.existsSync(designQaPath)) return;

    const designQaSource = fs.readFileSync(designQaPath, 'utf8');
    [
      '# 28 AI 回答依据',
      'fresh visual',
      'exact gate `0`',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
      'final result: passed',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});
