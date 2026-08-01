import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const mockPath = path.join(root, 'region/mock/indicators.js');
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const loadIndicatorsModule = async () => {
  expect(fs.existsSync(mockPath), 'indicator prototypes need a dedicated local fixture').toBe(true);
  if (!fs.existsSync(mockPath)) return null;
  return import('./mock/indicators.js');
};

describe('prototype 02 data by sector', () => {
  it('provides a fresh, deeply frozen sector fixture matching the approved copy', async () => {
    const indicatorsModule = await loadIndicatorsModule();
    if (!indicatorsModule) return;

    const first = indicatorsModule.createIndicatorsFixture({ prototypeScene: 'sector' });
    const second = indicatorsModule.createIndicatorsFixture({ prototypeScene: 'sector' });

    expect(first).not.toBe(second);
    expect(first).toMatchObject({
      scene: 'sector',
      header: {
        title: '全部数据',
        subtitle: '23个专题 · 281条责任项',
      },
      section: {
        title: '主题板块',
        totalLabel: '共8个一级板块',
      },
    });
    expect(first.tabs).toEqual([
      { key: 'sector', label: '按板块' },
      { key: 'department', label: '按部门' },
    ]);
    expect(first.sectors).toHaveLength(8);
    expect(first.sectors.map((sector) => [sector.name, sector.count])).toEqual([
      ['经济运行', 46],
      ['项目投资', 34],
      ['生态安全', 31],
      ['乡村振兴', 36],
      ['民生保障', 58],
      ['文旅科技', 21],
      ['城市治理', 37],
      ['政务与关爱', 18],
    ]);
    expect(first.sectors[0]).toMatchObject({
      description: '经济态势、工业发展、电力监测',
      detailScene: 'economic-situation',
    });
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.header)).toBe(true);
    expect(Object.isFrozen(first.tabs)).toBe(true);
    expect(Object.isFrozen(first.sectors)).toBe(true);
    expect(Object.isFrozen(first.sectors[0])).toBe(true);
  });

  it('provides a fresh, deeply frozen search-results fixture matching prototype 03', async () => {
    const indicatorsModule = await loadIndicatorsModule();
    if (!indicatorsModule) return;

    const first = indicatorsModule.createIndicatorsFixture({ prototypeScene: 'search-results' });
    const second = indicatorsModule.createIndicatorsFixture({ prototypeScene: 'search-results' });

    expect(first).not.toBe(second);
    expect(first).toMatchObject({
      scene: 'search-results',
      keyword: '经济',
      section: { title: '搜索结果', totalLabel: '找到4项' },
      searchSummary: {
        relatedLabel: '与“经济”相关',
        count: 4,
        unitLabel: '个板块或指标',
      },
    });
    expect(first.results.map((result) => [result.title, result.meta, result.update])).toEqual([
      ['经济态势', '专题板块', '46条责任项'],
      ['地区生产总值', '市统计局 · 季度', '更新至2026年上半年'],
      ['一般公共预算收入', '市财政局 · 月度', '更新至2026年6月'],
      ['数字政府服务能力综合得分', '市大数据中心 · 月度', '更新至2026年6月'],
    ]);
    expect(first.results[0].destination).toEqual({
      path: '/pages/region/sector-detail',
      prototypeScene: 'economic-situation',
      sector: 'economic',
    });
    expect(first.results[1].destination).toEqual({
      path: '/pages/region/indicator-detail',
      prototypeScene: 'regional-gdp',
      code: 'GDP',
    });
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.searchSummary)).toBe(true);
    expect(Object.isFrozen(first.results)).toBe(true);
    expect(Object.isFrozen(first.results[0])).toBe(true);
    expect(Object.isFrozen(first.results[0].destination)).toBe(true);
  });

  it('provides a fresh, deeply frozen search-empty fixture matching prototype 04', async () => {
    const indicatorsModule = await loadIndicatorsModule();
    if (!indicatorsModule) return;

    const first = indicatorsModule.createIndicatorsFixture({ prototypeScene: 'search-empty' });
    const second = indicatorsModule.createIndicatorsFixture({ prototypeScene: 'search-empty' });

    expect(first).not.toBe(second);
    expect(first).toMatchObject({
      scene: 'search-empty',
      keyword: '不存在',
      emptyState: {
        title: '未找到相关数据',
        description: '请尝试其他指标、板块或部门名称',
        actionLabel: '清空搜索',
      },
    });
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.header)).toBe(true);
    expect(Object.isFrozen(first.tabs)).toBe(true);
    expect(Object.isFrozen(first.emptyState)).toBe(true);
  });

  it('normalizes unsupported prototype scenes without implementing page 05', async () => {
    const indicatorsModule = await loadIndicatorsModule();
    if (!indicatorsModule) return;

    expect(indicatorsModule.createIndicatorsFixture()).toMatchObject({ scene: 'sector' });
    expect(indicatorsModule.createIndicatorsFixture({ prototypeScene: 'department' })).toMatchObject({
      scene: 'sector',
    });
    expect(indicatorsModule.createIndicatorsFixture({ prototypeScene: 'unknown' })).toMatchObject({
      scene: 'sector',
    });
    expect(
      indicatorsModule.createIndicatorsFixture(
        Object.create({ prototypeScene: 'search-empty', keyword: '不存在' }),
      ),
    ).toMatchObject({ scene: 'sector' });
  });

  it('bounds search keywords without splitting Unicode surrogate pairs', async () => {
    const indicatorsModule = await loadIndicatorsModule();
    if (!indicatorsModule) return;

    const boundaryKeyword = `${'a'.repeat(63)}😀`;
    const normalized = indicatorsModule.normalizeIndicatorKeyword(boundaryKeyword);

    expect(Array.from(normalized)).toHaveLength(64);
    expect(normalized).toBe(boundaryKeyword);
    expect(() => encodeURIComponent(normalized)).not.toThrow();
    expect(indicatorsModule.normalizeIndicatorKeyword(`${'a'.repeat(64)}😀`)).toBe(
      'a'.repeat(64),
    );
  });

  it('reads only own route options at the page boundary', async () => {
    const indicatorsModule = await loadIndicatorsModule();
    if (!indicatorsModule) return;

    expect(indicatorsModule.readIndicatorOption).toBeTypeOf('function');
    const inherited = Object.create({ keyword: '不存在', prototypeVisual: '1' });
    expect(indicatorsModule.readIndicatorOption(inherited, 'keyword')).toBeUndefined();
    expect(indicatorsModule.readIndicatorOption(inherited, 'prototypeVisual')).toBeUndefined();
    expect(
      indicatorsModule.readIndicatorOption({ keyword: '经济', prototypeVisual: '1' }, 'keyword'),
    ).toBe('经济');
  });

  it('renders the approved 853px sector-grid structure with only local mock data', () => {
    const source = readSource('pages/region/indicators.vue');

    [
      'data-sector-page',
      'data-sector-header',
      'data-sector-search',
      'data-sector-tabs',
      'data-sector-heading',
      'data-sector-grid',
      'data-sector-card',
      'createIndicatorsFixture',
      "prototypeScene: 'economic-situation'",
      "fixture.scene === 'search-results'",
      "prototypeScene: 'department'",
      '23个专题 · 281条责任项',
      'fixture.section.totalLabel',
      '<canvas',
      '<s-layout',
    ].forEach((fragment) => expect(source).toContain(fragment));

    expect(source).not.toMatch(
      /MobileApi|PrototypeGateway|fetch\(|axios|request\(|\/app-api\/|<svg|<image[^>]+02-全部数据/,
    );
  });

  it('renders the approved prototype-03 result structure without regressing the shared shell', () => {
    const source = readSource('pages/region/indicators.vue');

    [
      "fixture.scene === 'search-results'",
      'data-search-results',
      'data-search-summary',
      'data-search-list',
      'data-search-result',
      'fixture.searchSummary.relatedLabel',
      'fixture.searchSummary.count',
      'fixture.searchSummary.unitLabel',
      '已展示全部搜索结果',
      'clearSearch',
      'openSearchResult',
      'result.destination.prototypeScene',
    ].forEach((fragment) => expect(source).toContain(fragment));

    expect(source).not.toMatch(/<image[^>]+03-全部数据|MobileApi|PrototypeGateway/);
  });

  it('renders prototype 04 through an isolated local empty-state component', () => {
    const pageSource = readSource('pages/region/indicators.vue');
    const emptyPath = path.join(root, 'region/components/indicator-search-empty.vue');

    expect(fs.existsSync(emptyPath), 'prototype 04 needs a focused empty-state component').toBe(true);
    if (!fs.existsSync(emptyPath)) return;
    const emptySource = fs.readFileSync(emptyPath, 'utf8');

    [
      "fixture.scene === 'search-empty'",
      'IndicatorSearchEmpty',
      ':state="fixture.emptyState"',
      '@clear="clearSearch"',
      "? 'search-empty'",
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    [
      'indicator-search-empty',
      'dataSearchEmptyIcon',
      'dataSearchEmptyArrow',
      'state.title',
      'state.description',
      'state.actionLabel',
      'aria-label="清空搜索"',
      '@keydown.enter.prevent="clearSearch"',
      '@keydown.space.prevent="clearSearch"',
    ].forEach((fragment) => expect(emptySource).toContain(fragment));

    expect(`${pageSource}\n${emptySource}`).not.toMatch(
      /<image[^>]+04-全部数据|MobileApi|PrototypeGateway|fetch\(|axios|request\(|\/app-api\//,
    );
  });

  it('uses real keyboard handlers for every visible action and keeps navigation same-origin', () => {
    const source = readSource('pages/region/indicators.vue');

    [
      'aria-label="返回"',
      'aria-label="筛选全部数据"',
      'aria-label="搜索"',
      ':aria-label="`切换到${tab.label}`"',
      ':aria-label="`查看${sector.name}板块详情`"',
      '@keydown.enter.prevent="goBack"',
      '@keydown.space.prevent="goBack"',
      '@keydown.enter.prevent="showFilterFeedback"',
      '@keydown.space.prevent="showFilterFeedback"',
      '@keydown.enter.prevent="submitSearch"',
      '@keydown.space.prevent="submitSearch"',
      '@keydown.enter.prevent="selectTab(tab.key)"',
      '@keydown.space.prevent="selectTab(tab.key)"',
      '@keydown.enter.prevent="openSector(sector)"',
      '@keydown.space.prevent="openSector(sector)"',
      '@keydown.enter.prevent="clearSearch"',
      '@keydown.space.prevent="clearSearch"',
      '@keydown.enter.prevent="openSearchResult(result)"',
      '@keydown.space.prevent="openSearchResult(result)"',
      "sheep.$router.go('/pages/index/index')",
      "sheep.$router.go('/pages/region/indicators'",
      "sheep.$router.go('/pages/region/sector-detail'",
      "normalizeIndicatorKeyword(readIndicatorOption(options, 'keyword'))",
      "readIndicatorOption(options, 'prototypeVisual') === '1'",
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('defines a dedicated visual and interaction gate below three percent', () => {
    const e2ePath = path.join(root, 'e2e/visual/02-data-by-sector.spec.ts');
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const source = fs.readFileSync(e2ePath, 'utf8');
    [
      "openPrototypeScene(page, '02-data-by-sector')",
      "prototypeKey: '02-data-by-sector'",
      'referenceSize).toEqual([853, 1845])',
      'actualSize).toEqual([853, 1845])',
      'expect(result.diffPixelRatio).toBeLessThan(0.03)',
      'expect(result.consoleErrors).toEqual([])',
      'expect(result.unexpectedBackendRequests).toEqual([])',
      "for (const key of ['Enter', 'Space'])",
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('defines a page-03 visual and keyboard gate below three percent', () => {
    const e2ePath = path.join(root, 'e2e/visual/03-data-search-results.spec.ts');
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const source = fs.readFileSync(e2ePath, 'utf8');
    [
      "openPrototypeScene(page, '03-data-search-results')",
      "prototypeKey: '03-data-search-results'",
      'referenceSize).toEqual([853, 1845])',
      'actualSize).toEqual([853, 1845])',
      'expect(result.diffPixelRatio).toBeLessThan(0.03)',
      'expect(result.consoleErrors).toEqual([])',
      'expect(result.unexpectedBackendRequests).toEqual([])',
      "for (const key of ['Enter', 'Space'])",
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('defines a page-04 visual and keyboard gate below three percent', () => {
    const e2ePath = path.join(root, 'e2e/visual/04-data-search-empty.spec.ts');
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const source = fs.readFileSync(e2ePath, 'utf8');
    [
      "openPrototypeScene(page, '04-data-search-empty')",
      "prototypeKey: '04-data-search-empty'",
      'referenceSize).toEqual([853, 1845])',
      'actualSize).toEqual([853, 1845])',
      'expect(result.diffPixelRatio).toBeLessThan(0.03)',
      'expect(result.consoleErrors).toEqual([])',
      'expect(result.unexpectedBackendRequests).toEqual([])',
      "for (const key of ['Enter', 'Space'])",
    ].forEach((fragment) => expect(source).toContain(fragment));
  });
});
