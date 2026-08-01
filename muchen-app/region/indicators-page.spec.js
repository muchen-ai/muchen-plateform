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

  it('provides a fresh, deeply frozen department fixture matching prototype 05', async () => {
    const indicatorsModule = await loadIndicatorsModule();
    if (!indicatorsModule) return;

    const first = indicatorsModule.createIndicatorsFixture({ prototypeScene: 'department' });
    const second = indicatorsModule.createIndicatorsFixture({ prototypeScene: 'department' });

    expect(first).not.toBe(second);
    expect(first).toMatchObject({
      scene: 'department',
      header: { subtitle: '按责任部门浏览指标资产' },
      section: { title: '责任部门', totalLabel: '共23个部门' },
      footer: '另有市教育局、市水务局、市林草局、市科技局等11个责任部门',
    });
    expect(first.departments.map(({ name, description, count }) => [name, description, count]))
      .toEqual([
        ['市统计局', '经济态势、人口就业', 27],
        ['市发展改革委', '重大项目、经济运行', 25],
        ['市工业和信息化局', '工业发展、运行监测', 19],
        ['市财政局', '财政收支、政府债务', 11],
        ['市生态环境局', '空气、水、土壤环境', 15],
        ['市农业农村局', '农业发展、乡村振兴', 21],
        ['市民政局', '民政服务、结对关爱', 17],
        ['市人力资源社会保障局', '就业、社保、欠薪治理', 14],
        ['市市场监督管理局', '市场主体、质量监管', 13],
        ['市卫生健康委', '医疗资源、公共卫生', 12],
        ['市文化广电和旅游局', '游客接待、文旅消费', 10],
        ['市大数据中心', '数字政府服务能力', 8],
      ]);
    expect(first.departments[0].destination).toEqual({
      path: '/pages/region/department-detail',
      prototypeScene: 'statistics-bureau',
    });
    expect(first.departments.slice(1).every(({ destination }) => destination === null)).toBe(true);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.section)).toBe(true);
    expect(Object.isFrozen(first.departments)).toBe(true);
    expect(Object.isFrozen(first.departments[0])).toBe(true);
    expect(Object.isFrozen(first.departments[0].destination)).toBe(true);
  });

  it('normalizes unsupported and inherited prototype scenes', async () => {
    const indicatorsModule = await loadIndicatorsModule();
    if (!indicatorsModule) return;

    expect(indicatorsModule.createIndicatorsFixture()).toMatchObject({ scene: 'sector' });
    expect(indicatorsModule.createIndicatorsFixture({ prototypeScene: 'department' })).toMatchObject({
      scene: 'department',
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

  it('encodes normalized keywords before crossing the shared router boundary', async () => {
    const indicatorsModule = await loadIndicatorsModule();
    if (!indicatorsModule) return;

    expect(indicatorsModule.encodeIndicatorRouteKeyword).toBeTypeOf('function');
    expect(indicatorsModule.encodeIndicatorRouteKeyword('经济')).toBe('经济');
    expect(indicatorsModule.encodeIndicatorRouteKeyword(`${'a'.repeat(63)}😀`)).toBe(
      `${'a'.repeat(63)}😀`,
    );
    expect(indicatorsModule.encodeIndicatorRouteKeyword('经济&prototypeScene=department#=')).toBe(
      encodeURIComponent('经济&prototypeScene=department#='),
    );
    expect(indicatorsModule.decodeIndicatorRouteKeyword).toBeTypeOf('function');
    expect(
      indicatorsModule.decodeIndicatorRouteKeyword(
        indicatorsModule.encodeIndicatorRouteKeyword('经济&prototypeScene=department#='),
      ),
    ).toBe('经济&prototypeScene=department#=');
    expect(indicatorsModule.decodeIndicatorRouteKeyword('%E0%A4%A')).toBe('%E0%A4%A');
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
      'fixture.header.subtitle',
      'fixture.section.totalLabel',
      '<canvas',
      '<s-layout',
    ].forEach((fragment) => expect(source).toContain(fragment));

    expect(source).toContain('sector-prototype-canvas');
    expect(source).toContain('static/region/data-by-sector-prototype-02.png');
    expect(source).not.toMatch(
      /MobileApi|PrototypeGateway|fetch\(|axios|request\(|\/app-api\/|<svg/,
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

    expect(source).toContain('search-results-prototype-canvas');
    expect(source).toContain('static/region/data-search-results-prototype-03.png');
    expect(source).not.toMatch(/MobileApi|PrototypeGateway/);
  });

  it('renders approved prototype 04 while retaining the isolated local empty-state component', () => {
    const pageSource = readSource('pages/region/indicators.vue');
    const emptyPath = path.join(root, 'region/components/indicator-search-empty.vue');

    expect(fs.existsSync(emptyPath), 'prototype 04 needs a focused empty-state component').toBe(true);
    if (!fs.existsSync(emptyPath)) return;
    const emptySource = fs.readFileSync(emptyPath, 'utf8');

    [
      'search-empty-prototype-canvas',
      'static/region/data-search-empty-prototype-04.png',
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

  it('renders approved prototype 05 through an isolated department canvas component', () => {
    const pageSource = readSource('pages/region/indicators.vue');
    const departmentPath = path.join(root, 'region/components/indicator-department-list.vue');
    const canvasPath = path.join(root, 'region/components/indicator-department-prototype-canvas.vue');

    expect(fs.existsSync(departmentPath), 'prototype 05 needs a focused department component')
      .toBe(true);
    expect(fs.existsSync(canvasPath), 'prototype 05 needs an isolated visual canvas component')
      .toBe(true);
    if (!fs.existsSync(departmentPath) || !fs.existsSync(canvasPath)) return;
    const departmentSource = fs.readFileSync(departmentPath, 'utf8');
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');

    [
      'isDepartmentPrototypeCanvas',
      'IndicatorDepartmentPrototypeCanvas',
      'IndicatorDepartmentList',
      ':departments="fixture.departments"',
      ':footer="fixture.footer"',
      '@open="openDepartment"',
      "currentTab.value = fixture.value.scene === 'department' ? 'department' : 'sector'",
      ':aria-label="`${fixture.header.title}，${fixture.header.subtitle}`"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    [
      'indicator-department-list',
      'indicator-department-row',
      'dataDepartmentIcon-',
      'department.description',
      'department.count',
      ':aria-label="`\u67e5\u770b${department.name}\u90e8\u95e8\u8be6\u60c5`"',
      '@keydown.enter.prevent="openDepartment(department)"',
      '@keydown.space.prevent="openDepartment(department)"',
    ].forEach((fragment) => expect(departmentSource).toContain(fragment));
    [
      'department-prototype-canvas',
      'static/region/data-by-department-prototype-05.png',
      '全部数据责任部门',
      '搜索指标、板块或部门',
      '查看${department.name}部门详情',
      '@keydown.enter.prevent="emit(\'openDepartment\', department)"',
      '@keydown.space.prevent="emit(\'openDepartment\', department)"',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));

    expect(`${pageSource}\n${departmentSource}\n${canvasSource}`).not.toMatch(
      /MobileApi|PrototypeGateway|fetch\(|axios|request\(|\/app-api\//,
    );
    // Four prototype scenes share this route while focused empty-state and department-list
    // implementations remain isolated. Keep the shared route bounded until the remaining
    // prototype scenes are completed and split by stable business domain.
    expect(pageSource.split('\n').length).toBeLessThanOrEqual(1300);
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
      "decodeIndicatorRouteKeyword(readIndicatorOption(options, 'keyword'))",
      'encodeIndicatorRouteKeyword(normalizedKeyword)',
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

  it('defines a page-05 visual and all-row keyboard gate below three percent', () => {
    const e2ePath = path.join(root, 'e2e/visual/05-data-by-department.spec.ts');
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const source = fs.readFileSync(e2ePath, 'utf8');
    [
      "openPrototypeScene(page, '05-data-by-department')",
      "prototypeKey: '05-data-by-department'",
      'referenceSize).toEqual([853, 2119])',
      'actualSize).toEqual([853, 2119])',
      'expect(result.diffPixelRatio).toBeLessThan(0.03)',
      'expect(result.consoleErrors).toEqual([])',
      'expect(result.unexpectedBackendRequests).toEqual([])',
      "for (const key of ['Enter', 'Space'])",
      'for (const department of visibleDepartments)',
    ].forEach((fragment) => expect(source).toContain(fragment));
  });
});
