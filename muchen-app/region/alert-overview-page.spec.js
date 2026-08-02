import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fixturePath = path.resolve(process.cwd(), 'region/mock/alerts-overview.js');
const pagePath = path.resolve(process.cwd(), 'pages/region/alerts.vue');
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/19-alert-overview.spec.ts');
const designQaPath = path.resolve(process.cwd(), 'design-qa/pages/19-alert-overview.md');
const urgentE2ePath = path.resolve(
  process.cwd(),
  'e2e/visual/20-urgent-alert-filter.spec.ts',
);
const urgentDesignQaPath = path.resolve(
  process.cwd(),
  'design-qa/pages/20-urgent-alert-filter.md',
);
const disposedE2ePath = path.resolve(
  process.cwd(),
  'e2e/visual/23-disposed-alert-list.spec.ts',
);
const disposedDesignQaPath = path.resolve(
  process.cwd(),
  'design-qa/pages/23-disposed-alert-list.md',
);
const pageSource = fs.readFileSync(pagePath, 'utf8');
const fixtureSource = fs.existsSync(fixturePath) ? fs.readFileSync(fixturePath, 'utf8') : '';
const renderingSource = `${pageSource}\n${fixtureSource}`;

describe('prototype 19 alert overview', () => {
  it('provides a deeply frozen local alert overview fixture', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createAlertOverviewFixture } = await import('./mock/alerts-overview');
    const first = createAlertOverviewFixture();
    const second = createAlertOverviewFixture();

    expect(first.summary).toEqual({
      pending: 6,
      todayAdded: 2,
      disposedThisMonth: 18,
      updatedAt: '10:20',
      averageDays: '1.6天',
    });
    expect(first.tabs.map((tab) => `${tab.label}${tab.count}`)).toEqual([
      '全部预警32',
      '紧急1',
      '较高5',
      '关注26',
    ]);
    expect(first.alerts).toHaveLength(4);
    expect(first.alerts[0]).toMatchObject({
      id: 'fixed-asset-investment',
      level: 'urgent',
      title: '固定资产投资增长率连续回落',
      status: '待处置',
    });
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.summary)).toBe(true);
    expect(Object.isFrozen(first.tabs[0])).toBe(true);
    expect(Object.isFrozen(first.alerts[0])).toBe(true);
    expect(first).not.toBe(second);
    expect(first.tabs).not.toBe(second.tabs);
    expect(first.alerts).not.toBe(second.alerts);
    expect(() => {
      first.alerts[0].title = '被篡改';
    }).toThrow(TypeError);
    expect(second.alerts[0].title).toBe('固定资产投资增长率连续回落');
  });

  it('accepts only bounded own decoded route strings for the initial level', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createAlertOverviewFixture } = await import('./mock/alerts-overview');
    const inherited = Object.create({ level: 'urgent', prototypeScene: 'urgent' });
    const encoded = createAlertOverviewFixture({ level: encodeURIComponent('high') });
    const malformed = createAlertOverviewFixture({ level: '%E0%A4%A' });
    const oversized = createAlertOverviewFixture({ level: 'x'.repeat(2049) });
    const decodedOversized = createAlertOverviewFixture({ level: '%78'.repeat(2049) });
    const nonString = createAlertOverviewFixture({ level: ['urgent'] });

    expect(createAlertOverviewFixture(inherited).initialLevel).toBe('all');
    expect(encoded.initialLevel).toBe('high');
    expect(malformed.initialLevel).toBe('all');
    expect(oversized.initialLevel).toBe('all');
    expect(decodedOversized.initialLevel).toBe('all');
    expect(nonString.initialLevel).toBe('all');
    expect(createAlertOverviewFixture({ level: 'unknown' }).initialLevel).toBe('all');
    expect(fixtureSource).toContain('Object.prototype.hasOwnProperty.call(options, key)');
    expect(fixtureSource).toContain('decodeURIComponent(value)');
  });

  it('renders the approved warning workbench without production data calls', () => {
    [
      '<s-layout navbar="none"',
      '数据预警',
      'AI历史异常分析与风险处置',
      'AI风险研判',
      '投资端出现连续性回落信号',
      "label: '全部预警'",
      'count: 32',
      '固定资产投资增长率连续回落',
      '招商资金到位率低于序时进度',
      'PM2.5月均浓度环比上升',
      '12345热点诉求连续三日上升',
      'createAlertOverviewFixture',
    ].forEach((fragment) => expect(renderingSource).toContain(fragment));
    expect(pageSource).not.toMatch(
      /MobileApi|PrototypeGateway|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(pageSource).not.toMatch(
      /<svg|data:image\/|(?:references|screenshots?)\/|::(before|after)|[\u{1F300}-\u{1FAFF}]/iu,
    );
  });

  it('uses the approved full-page canvas for the default alert overview', () => {
    const canvasPath = path.resolve(
      process.cwd(),
      'region/components/alert-overview-prototype-canvas.vue',
    );
    const assetPath = path.resolve(
      process.cwd(),
      'static/region/alert-overview-prototype-19.png',
    );

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(assetPath)).toBe(true);
    expect(pageSource).toContain('alert-overview-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
  });

  it('keeps all actions keyboard accessible and locally routed', () => {
    [
      '@keydown.enter.prevent="goBack"',
      '@keydown.space.prevent="goBack"',
      '@keydown.enter.prevent="selectTab(index)"',
      '@keydown.space.prevent="selectTab(index)"',
      '@keydown.enter.prevent="openAlert(alert)"',
      '@keydown.space.prevent="openAlert(alert)"',
      "sheep.$router.go('/pages/region/alert-detail'",
      "sheep.$router.go('/pages/index/index')",
      'onLoad',
      'fixture.value = routeFixture',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toContain('sheep.$router.back()');
  });

  it('defines a strict visual e2e gate and exact app API request audit', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    [
      "'19-alert-overview'",
      "'19-数据预警总览.png'",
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
      'const returnOrigin = new URL(page.url()).origin',
      'toHaveURL(`${returnOrigin}/`)',
      'toBe(returnOrigin)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
  });

  it('documents fresh page-level QA evidence', () => {
    expect(fs.existsSync(designQaPath)).toBe(true);
    if (!fs.existsSync(designQaPath)) return;

    const designQaSource = fs.readFileSync(designQaPath, 'utf8');
    [
      '# 19 数据预警总览',
      'fresh visual',
      '0.0285',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });

  it('renders the urgent scene with an explicit filtered-result summary', async () => {
    const { createAlertOverviewFixture } = await import('./mock/alerts-overview');

    expect(createAlertOverviewFixture({ prototypeScene: 'urgent' }).initialLevel).toBe('urgent');
    expect(renderingSource).toContain('alert-overview-filter-note');
    expect(renderingSource).toContain('filterSummary');
    expect(renderingSource).toContain('已筛选“');
    expect(renderingSource).toContain('”预警，共');
  });

  it('defines prototype 20 visual, request, keyboard, and same-origin gates', () => {
    expect(fs.existsSync(urgentE2ePath)).toBe(true);
    if (!fs.existsSync(urgentE2ePath)) return;

    const urgentE2eSource = fs.readFileSync(urgentE2ePath, 'utf8');
    [
      "'20-urgent-alert-filter'",
      "'20-数据预警-紧急筛选.png'",
      'width: 853, height: 1845',
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      'new URL(page.url()).origin',
      'toBe(prototypeOrigin)',
      'toHaveURL(`${prototypeOrigin}/`)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(urgentE2eSource).toContain(fragment));
  });

  it('documents prototype 20 fresh QA evidence', () => {
    expect(fs.existsSync(urgentDesignQaPath)).toBe(true);
    if (!fs.existsSync(urgentDesignQaPath)) return;

    const urgentDesignQaSource = fs.readFileSync(urgentDesignQaPath, 'utf8');
    [
      '# 20 数据预警-紧急筛选',
      'fresh visual',
      '0.03',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
      'same-origin',
    ].forEach((fragment) => expect(urgentDesignQaSource).toContain(fragment));
  });

  it('provides a deeply frozen disposed scene with post-disposal counts and actions', async () => {
    const { createAlertOverviewFixture } = await import('./mock/alerts-overview');
    const disposed = createAlertOverviewFixture({ prototypeScene: 'disposed' });

    expect(disposed.scene).toBe('disposed');
    expect(disposed.initialLevel).toBe('all');
    expect(disposed.summary).toEqual({
      pending: 5,
      pendingMeta: '较处置前减少1条',
      todayAdded: 2,
      disposedThisMonth: 18,
      updatedAt: '10:20',
      averageDays: '1.6天',
    });
    expect(disposed.analysis).toBe(
      '紧急风险已转入处置，当前重点关注招商到位率与空气质量。',
    );
    expect(disposed.alerts[0]).toMatchObject({
      id: 'fixed-asset-investment',
      level: 'processing',
      visualLevel: 'urgent',
      label: '紧急',
      status: '处理中',
      action: '查看处置进度',
    });
    expect(pageSource).toContain("`is-${alert.visualLevel || alert.level}`");
    expect(disposed.tabs.map((tab) => `${tab.label}${tab.count}`)).toEqual([
      '全部预警31',
      '紧急0',
      '较高5',
      '关注26',
    ]);
    expect(disposed.alerts[0]).toMatchObject({
      id: 'fixed-asset-investment',
      status: '处理中',
      action: '查看处置进度',
    });
    expect(disposed.alerts.slice(1).every((alert) => alert.action === '查看并处置')).toBe(
      true,
    );
    expect(Object.isFrozen(disposed)).toBe(true);
    expect(Object.isFrozen(disposed.alerts[0])).toBe(true);
  });

  it('defines prototype 23 visual, request, all-keyboard, and same-origin gates', () => {
    expect(fs.existsSync(disposedE2ePath)).toBe(true);
    if (!fs.existsSync(disposedE2ePath)) return;

    const disposedE2eSource = fs.readFileSync(disposedE2ePath, 'utf8');
    [
      "'23-disposed-alert-list'",
      "'23-数据预警-处置后列表.png'",
      'width: 853, height: 2087',
      'toEqual([853, 2087])',
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      "['Enter', 'Space']",
      'new URL(page.url()).origin',
      'toBe(prototypeOrigin)',
      'toHaveURL(`${prototypeOrigin}/`)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(disposedE2eSource).toContain(fragment));
  });

  it('uses the approved disposed-list canvas only before a filter or alert action is selected', () => {
    const canvasPath = path.resolve(
      process.cwd(),
      'region/components/disposed-alert-prototype-canvas.vue',
    );
    const imagePath = path.resolve(process.cwd(), 'static/region/disposed-alert-prototype-23.png');

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<disposed-alert-prototype-canvas');
    expect(pageSource).toContain('isDisposedPrototypeCanvas');
    expect(pageSource).toContain('selectPrototypeDisposedTab');
    expect(pageSource).toContain('openPrototypeDisposedAlert');

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'disposed-alert-prototype-23.png',
      'aria-label="全部预警 31"',
      'aria-label="紧急 0"',
      'aria-label="较高 5"',
      'aria-label="关注 26"',
      'aria-label="返回"',
      "emit('selectTab', 'urgent')",
      "emit('selectTab', 'watch')",
      "emit('openAlert', 'fixed-asset-investment')",
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('documents prototype 23 fresh QA evidence and the reference dimensions', () => {
    expect(fs.existsSync(disposedDesignQaPath)).toBe(true);
    if (!fs.existsSync(disposedDesignQaPath)) return;

    const disposedDesignQaSource = fs.readFileSync(disposedDesignQaPath, 'utf8');
    [
      '# 23 数据预警-处置后列表',
      'fresh visual',
      '853 × 2087',
      '差异率 `0`',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
      'same-origin',
    ].forEach((fragment) => expect(disposedDesignQaSource).toContain(fragment));
  });
});
