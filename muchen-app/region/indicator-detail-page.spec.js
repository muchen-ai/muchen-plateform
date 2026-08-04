import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const appRoot = process.cwd();
const fixturePath = path.resolve(appRoot, 'region/mock/indicator-detail.js');
const pagePath = path.resolve(appRoot, 'pages/region/indicator-detail.vue');
const canvasPath = path.resolve(appRoot, 'region/components/indicator-detail-prototype-canvas.vue');
const e2ePath = path.resolve(appRoot, 'e2e/visual/09-indicator-detail.spec.ts');
const designQaPath = path.resolve(appRoot, 'design-qa/pages/09-indicator-detail.md');
const pageSource = fs.readFileSync(pagePath, 'utf8');
const canvasSource = fs.readFileSync(canvasPath, 'utf8');

describe('prototype 09 indicator detail', () => {
  it('creates fresh deeply frozen fixtures from bounded own decoded route strings', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createIndicatorDetailFixture } = await import('./mock/indicator-detail');
    const first = createIndicatorDetailFixture();
    const second = createIndicatorDetailFixture();
    const inherited = Object.create({
      prototypeScene: 'regional-gdp',
      code: 'GDP',
      range: 'four',
    });

    expect(first).toMatchObject({
      header: {
        title: '地区生产总值',
        subtitle: '经济态势 · 市统计局',
        badge: '演示数据',
      },
      summary: {
        status: '正常',
        period: '2026年上半年',
        value: '1,258.4',
        unit: '亿元',
        yearOnYear: '+6.8%',
        targetProgress: '52.4%',
        updatedAt: '2026-07-26 18:20',
        source: '市统计局',
      },
      trend: {
        title: '趋势分析',
        initialRange: 'six',
        insight: '连续3个季度增速高于全省平均水平',
      },
      interpretation: {
        title: 'AI专业解读',
        confidence: '可信度96%',
        action: '追问这个指标',
      },
      definitions: {
        title: '指标口径',
      },
    });
    expect(first.trend.ranges).toEqual([
      { key: 'six', label: '近6个季度' },
      { key: 'four', label: '近4个季度' },
    ]);
    expect(first.trend.points).toEqual([
      { period: '25Q1', value: 5.4 },
      { period: '25Q2', value: 5.7 },
      { period: '25Q3', value: 5.9 },
      { period: '25Q4', value: 6.1 },
      { period: '26Q1', value: 6.3 },
      { period: '26Q2', value: 6.8 },
    ]);
    expect(first.comparison.rows).toEqual([
      {
        key: 'city',
        label: '白银市',
        value: '6.8%',
        progress: 68,
        rank: '第4',
        tone: 'primary',
      },
      {
        key: 'province',
        label: '全省平均',
        value: '6.2%',
        progress: 62,
        rank: '',
        tone: 'muted',
      },
      {
        key: 'target',
        label: '年度目标',
        value: '6.0%',
        progress: 60,
        rank: '',
        tone: 'muted',
      },
    ]);
    expect(first.interpretation.bullets).toHaveLength(3);
    expect(first.definitions.rows).toEqual([
      { label: '统计范围', value: '白银市行政区域内所有常住单位' },
      { label: '更新频率', value: '季度' },
      { label: '责任部门', value: '市统计局' },
      { label: '口径说明', value: '按不变价格计算增速，最终值以统计公报为准' },
    ]);

    expect(createIndicatorDetailFixture(inherited)).toEqual(first);
    expect(
      createIndicatorDetailFixture({
        prototypeScene: encodeURIComponent('regional-gdp'),
        code: encodeURIComponent('GDP'),
        range: encodeURIComponent('four'),
      }).trend.initialRange,
    ).toBe('four');
    expect(createIndicatorDetailFixture({ prototypeScene: '%E0%A4%A' })).toEqual(first);
    expect(createIndicatorDetailFixture({ code: 'x'.repeat(129) })).toEqual(first);
    expect(createIndicatorDetailFixture({ range: '<script>' })).toEqual(first);
    expect(createIndicatorDetailFixture({ code: 'GDP%00' })).toEqual(first);

    const frozenNodes = [
      first,
      first.header,
      first.summary,
      first.trend,
      first.trend.ranges,
      ...first.trend.ranges,
      first.trend.points,
      ...first.trend.points,
      first.comparison,
      first.comparison.rows,
      ...first.comparison.rows,
      first.interpretation,
      first.interpretation.bullets,
      first.definitions,
      first.definitions.rows,
      ...first.definitions.rows,
    ];
    frozenNodes.forEach((node) => expect(Object.isFrozen(node)).toBe(true));
    expect(first).not.toBe(second);
    expect(first.trend).not.toBe(second.trend);
    expect(first.trend.points).not.toBe(second.trend.points);
    expect(first.comparison.rows).not.toBe(second.comparison.rows);
    expect(() => {
      first.trend.points[0].value = 99;
    }).toThrow(TypeError);
    expect(second.trend.points[0].value).toBe(5.4);
  });

  it('renders the approved cockpit using project components and real keyboard handlers', () => {
    [
      '<s-layout',
      '<uni-card',
      '<su-progress',
      '<s-empty',
      'indicator-detail-header',
      'indicator-detail-summary',
      'indicator-detail-trend',
      'indicator-detail-chart',
      'indicator-detail-comparison',
      'indicator-detail-interpretation',
      'indicator-detail-definition',
      'IndicatorDetailPrototypeCanvas',
      'isPrototypeCanvas',
      'liveErrorMessage',
      'loadIndicatorDetailData',
      '重新加载',
      'cicon-android',
      'cicon-magic',
      'cicon-chat',
      'createIndicatorDetailFixture',
      'aria-label="返回"',
      'aria-label="切换趋势周期"',
      'aria-label="追问这个指标"',
      '@keydown.enter.prevent',
      '@keydown.space.prevent',
      '@tap="openFollowup"',
      'getCurrentPages().length <= 1',
      'fail: fallbackToCategory',
      '/pages/region/ai-chat?prototypeScene=indicator-answer',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    [
      'indicator-detail-prototype-canvas',
      'static/region/indicator-detail-prototype-09.png',
      '@keydown.enter.prevent="emit(\'toggleRange\')"',
      '@keydown.space.prevent="emit(\'followup\')"',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
    expect(pageSource).not.toContain('prototype-page-scaffold');
  });

  it('uses only local fixture data and rejects forbidden visual or request shortcuts', () => {
    expect(pageSource.split(/\r?\n/).length).toBeLessThanOrEqual(800);
    expect(pageSource).not.toMatch(
      /MobileApi|PrototypeGateway|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(canvasSource).not.toMatch(/<svg|<canvas|data:image\/|e2e\/visual\/references/);
    expect(pageSource).not.toContain('@/e2e/visual/references');
    expect(pageSource).not.toContain('document.querySelector');
    expect(pageSource).not.toContain('<overview-trend-chart');
  });

  it('defines a strict visual gate, exact request audit, and complete keyboard navigation', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    [
      "'09-indicator-detail'",
      "'09-指标详情-地区生产总值.png'",
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      '/app-api/member/user/get-shadow',
      '/app-api/member/user/get/child',
      '/app-api/private?next=/app-api/member/user/get',
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      'maxDiffPixelRatio: 0.0299',
      'expect(result.diffPixelRatio).toBeLessThan(0.0299)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
  });

  it('documents fresh page-level QA evidence', () => {
    expect(fs.existsSync(designQaPath)).toBe(true);
    if (!fs.existsSync(designQaPath)) return;

    const designQaSource = fs.readFileSync(designQaPath, 'utf8');
    [
      '# 09 指标详情—地区生产总值',
      'fresh visual',
      '0.0299',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});
