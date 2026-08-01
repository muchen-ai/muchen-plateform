import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const mockPath = path.join(root, 'region/mock/indicators.js');
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const loadIndicatorsModule = async () => {
  expect(fs.existsSync(mockPath), 'prototype 02 needs a dedicated local fixture').toBe(true);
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

  it('normalizes unsupported prototype scenes to page 02 without implementing pages 03-05', async () => {
    const indicatorsModule = await loadIndicatorsModule();
    if (!indicatorsModule) return;

    expect(indicatorsModule.createIndicatorsFixture()).toMatchObject({ scene: 'sector' });
    expect(
      indicatorsModule.createIndicatorsFixture({ prototypeScene: 'search-results' }),
    ).toMatchObject({ scene: 'sector' });
    expect(indicatorsModule.createIndicatorsFixture({ prototypeScene: 'department' })).toMatchObject({
      scene: 'sector',
    });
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
      "prototypeScene: 'search-results'",
      "prototypeScene: 'department'",
      '23个专题 · 281条责任项',
      '共8个一级板块',
      '<canvas',
      '<s-layout',
    ].forEach((fragment) => expect(source).toContain(fragment));

    expect(source).not.toMatch(
      /MobileApi|PrototypeGateway|fetch\(|axios|request\(|\/app-api\/|<svg|<image[^>]+02-全部数据/,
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
      "sheep.$router.go('/pages/index/index')",
      "sheep.$router.go('/pages/region/indicators'",
      "sheep.$router.go('/pages/region/sector-detail'",
      'keyword.value = normalizeIndicatorKeyword(options.keyword)',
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
});
