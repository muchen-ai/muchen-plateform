import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createHomeFixture } from './mock/home';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('prototype 01 home page', () => {
  it('creates fresh deeply frozen local home fixtures that preserve the approved theme', () => {
    const first = createHomeFixture();
    const second = createHomeFixture();

    expect(first).not.toBe(second);
    expect(first).toMatchObject({
      city: '兰州市',
      displayCity: '白银市',
      departmentRole: '区发改委 · 数据员',
      updatedLabel: '数据更新至 2026年7月',
      hero: {
        eyebrow: '今日智报 / AI洞察',
        title: '工业投资保持稳健增长',
        value: '1,258.4',
        trend: '+6.8% ↑',
      },
      reporting: { completed: 28, total: 40, rate: 70, pending: 12, overdue: 4 },
      risks: { high: 2, medium: 5, normal: 25 },
    });
    expect(first.quickEntries).toHaveLength(4);
    expect(first.focusEntries).toHaveLength(8);
    expect(first.news.secondary).toHaveLength(2);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.hero)).toBe(true);
    expect(Object.isFrozen(first.quickEntries)).toBe(true);
    expect(Object.isFrozen(first.quickEntries[0])).toBe(true);
    expect(() => {
      first.hero.title = '被篡改';
    }).toThrow(TypeError);
    expect(second.hero.title).toBe('工业投资保持稳健增长');
  });

  it('provides every approved section through the accessible prototype canvas', () => {
    const pageSource = readSource('pages/index/index.vue');
    const fixtureSource = readSource('region/mock/home.js');
    const source = `${pageSource}\n${fixtureSource}`;
    const labels = [
      '今日智报 / AI洞察',
      '工业投资保持稳健增长',
      '经济脉搏 · 1—6月',
      '专题数据',
      '部门数据',
      '填报进度',
      '数据预警',
      '公告',
      '新闻动态',
      '重点指标专区',
      '数据要素 × 治理效能',
      '特色服务',
    ];

    labels.forEach((label) => expect(source).toContain(label));
    ['home-prototype-canvas', 'home-prototype-hit-layer', 'home-prototype-outline']
      .forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(source).toContain("import { createHomeFixture } from '@/region/mock/home'");
    expect(source).toContain('const fixture = createHomeFixture()');
  });

  it('keeps H5-only query parsing out of the native App bundle', () => {
    const source = readSource('pages/index/index.vue');

    expect(source).toMatch(
      /let isPrototypeVisual = false;\s*\/\/ #ifdef H5[\s\S]*?URLSearchParams\(window\.location\.search\)[\s\S]*?\/\/ #endif/,
    );
  });

  it('exposes every visible home entry to real keyboard events through one local router path', () => {
    const source = `${readSource('pages/index/index.vue')}\n${readSource('region/mock/home.js')}`;

    [
      'home-notification',
      'hero-analysis',
      'quick-sector',
      'quick-department',
      'quick-reporting',
      'quick-alerts',
      'home-announcement',
      'news-more',
      'news-featured',
      'news-secondary-1',
      'news-secondary-2',
      'focus-customize',
      'focus-economy',
      'focus-industry',
      'focus-projects',
      'focus-environment',
      'focus-agriculture',
      'focus-livelihood',
      'focus-government',
      'focus-all',
      'governance-banner',
      'service-reporting-progress',
      'service-reporting-remind',
      'service-alerts',
      'service-alert-details',
      'tab-home',
      'tab-ai',
      'tab-profile',
    ].forEach((action) => expect(source).toContain(action));

    ['role="button"', 'tabindex="0"', '@keydown.enter.stop.prevent', '@keydown.space.stop.prevent']
      .forEach((fragment) => expect(source).toContain(fragment));
    expect(source).toContain('const openEntry = (entry) =>');
    expect(source).toContain("const lastAction = ref('')");
    expect(source).toContain(':data-last-action="lastAction"');
    expect(source).toContain('lastAction.value = entry.action');
    expect(source).toContain('sheep.$router.go(entry.url, entry.query || {})');
  });

  it('uses the approved local prototype canvas without backend traffic', () => {
    const source = `${readSource('pages/index/index.vue')}\n${readSource(
      'region/components/region-tabbar.vue',
    )}\n${readSource('region/shared/home.scss')}\n${readSource('region/mock/home.js')}`;

    [
      '<s-layout',
      '<region-tabbar',
      '<uni-icons',
      '/static/region/home-prototype-01-porcelain-cerulean.png',
      'Missing home hit area',
    ]
      .forEach((fragment) => expect(source).toContain(fragment));
    expect(source).not.toMatch(
      /MobileApi|PrototypeGateway|overview-demo|view-state|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(source).not.toMatch(
      /<svg|<canvas|data:image\/|(?:references|screenshots?)\/|[\u{1F300}-\u{1FAFF}]/iu,
    );
  });

  it('keeps the approved full-page visual asset at its source dimensions', () => {
    const assetPath = path.join(root, 'static/region/home-prototype-01.png');

    expect(fs.existsSync(assetPath)).toBe(true);
    const asset = fs.readFileSync(assetPath);
    expect(asset.subarray(1, 4).toString('ascii')).toBe('PNG');
    expect(asset.readUInt32BE(16)).toBe(853);
    expect(asset.readUInt32BE(20)).toBe(2601);
  });

  it('uses the selected porcelain-cerulean visual source for the regional home', () => {
    const pageSource = readSource('pages/index/index.vue');
    const assetPath = path.join(root, 'static/region/home-prototype-01-porcelain-cerulean.png');

    expect(pageSource).toContain('/static/region/home-prototype-01-porcelain-cerulean.png');
    expect(fs.existsSync(assetPath)).toBe(true);

    const asset = fs.readFileSync(assetPath);
    expect(asset.subarray(1, 4).toString('ascii')).toBe('PNG');
    expect(asset.readUInt32BE(16)).toBe(854);
    expect(asset.readUInt32BE(20)).toBe(1842);
  });

  it('defines an 854 by prototype-height visual gate, exact request audit, and both keys', () => {
    const e2eSource = readSource('e2e/visual/01-home.spec.ts');

    [
      "'01-home'",
      "'01-首页.png'",
      'width: 854, height: 1842',
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      '/app-api/member/user/get-shadow',
      '/app-api/member/user/get/child',
      '/app-api/private?next=/app-api/member/user/get',
      "['Enter', 'Space'] as const",
      'page.keyboard.press(key)',
      'page.setViewportSize({ width: 430, height: 932 })',
      "getByLabel('底部导航')",
      'sectorEntry.click()',
      "toHaveAttribute('data-last-action', 'tab-home')",
      'page.waitForTimeout(80)',
      'maxDiffPixelRatio: 0.03',
      'expect(result.diffPixelRatio).toBeLessThan(0.03)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
  });

  it('documents fresh page-level QA evidence', () => {
    const designQaSource = readSource('design-qa/pages/01-home.md');

    ['854 × 1842', '< 3%', 'console/pageerror', '/app-api', 'Enter', 'Space', 'own string']
      .forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});
