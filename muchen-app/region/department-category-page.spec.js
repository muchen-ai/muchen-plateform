import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const appRoot = process.cwd();
const fixturePath = path.resolve(appRoot, 'region/mock/department-category.js');
const pagePath = path.resolve(appRoot, 'pages/region/department-category.vue');
const canvasPath = path.resolve(appRoot, 'region/components/department-category-prototype-canvas.vue');
const e2ePath = path.resolve(appRoot, 'e2e/visual/08-department-category.spec.ts');
const designQaPath = path.resolve(appRoot, 'design-qa/pages/08-department-category.md');
const pageSource = fs.readFileSync(pagePath, 'utf8');
const canvasSource = fs.readFileSync(canvasPath, 'utf8');

describe('prototype 08 department category', () => {
  it('creates fresh deeply frozen fixtures from bounded own decoded route strings', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createDepartmentCategoryFixture } = await import('./mock/department-category');
    const first = createDepartmentCategoryFixture();
    const second = createDepartmentCategoryFixture();
    const inherited = Object.create({
      category: 'unknown-category',
      filter: 'month',
    });

    expect(first).toMatchObject({
      header: {
        title: '宏观经济',
        subtitle: '市统计局 / 子分类',
        badge: '12项',
      },
      completeness: {
        label: '数据完整度',
        value: '98.6%',
        note: '12项指标中11项已更新',
      },
      filters: [
        { key: 'all', label: '全部', catalogCount: 12 },
        { key: 'quarter', label: '季度', catalogCount: 8 },
        { key: 'month', label: '月度', catalogCount: 4 },
      ],
      initialFilter: 'all',
      rule: {
        title: '更新规则',
        description: '季度数据以省统计局发布时间为主；月度数据在发布后2个工作日内完成更新。',
      },
    });
    expect(first.indicators).toHaveLength(8);
    expect(first.indicators[0]).toEqual({
      code: 'GDP',
      name: '地区生产总值',
      frequency: 'quarter',
      meta: '季度 · 单位：亿元',
      value: '1,258.4',
      change: '+6.8%',
      status: '正常',
      statusTone: 'normal',
    });
    expect(first.indicators.at(-1)).toMatchObject({
      code: 'DIGITAL_GOVERNMENT_SCORE',
      name: '部门数字政府服务能力得分',
      value: '91.8',
      status: '正常',
    });

    expect(createDepartmentCategoryFixture(inherited)).toEqual(first);
    expect(
      createDepartmentCategoryFixture({
        category: encodeURIComponent('macroeconomy'),
        filter: encodeURIComponent('month'),
      }).initialFilter,
    ).toBe('month');
    expect(createDepartmentCategoryFixture({ category: '%E0%A4%A' })).toEqual(first);
    expect(createDepartmentCategoryFixture({ category: 'x'.repeat(2050) })).toEqual(first);
    expect(createDepartmentCategoryFixture({ filter: '<script>' })).toEqual(first);

    const frozenNodes = [
      first,
      first.header,
      first.completeness,
      first.filters,
      ...first.filters,
      first.indicators,
      ...first.indicators,
      first.rule,
    ];
    frozenNodes.forEach((node) => expect(Object.isFrozen(node)).toBe(true));
    expect(first).not.toBe(second);
    expect(first.filters).not.toBe(second.filters);
    expect(first.indicators).not.toBe(second.indicators);
    expect(() => {
      first.indicators[0].name = '被篡改';
    }).toThrow(TypeError);
    expect(second.indicators[0].name).toBe('地区生产总值');
  });

  it('renders the approved structure with project components and local keyboard actions', () => {
    [
      '<s-layout',
      'department-category-header',
      'department-category-completeness',
      'department-category-filters',
      'department-category-indicators',
      'department-category-rule',
      'DepartmentCategoryPrototypeCanvas',
      'isPrototypeCanvas',
      'fixture.header.title',
      'fixture.completeness.value',
      'visibleIndicators',
      '<uni-icons',
      'cicon-grid',
      'createDepartmentCategoryFixture',
      'aria-label="返回"',
      ':aria-label="`筛选${filter.label}指标`"',
      'aria-label="指标预览"',
      'filter.catalogCount',
      ':aria-label="`查看${item.name}`"',
      '@keydown.enter.prevent',
      '@keydown.space.prevent',
      '@tap="openIndicator(item)"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    [
      'department-category-prototype-canvas',
      'static/region/department-category-prototype-08.png',
      '@keydown.enter.prevent="emit(\'selectFilter\', filter.key)"',
      '@keydown.space.prevent="emit(\'openIndicator\', item)"',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
    expect(pageSource).not.toContain('prototype-page-scaffold');
  });

  it('stays local and rejects forbidden visual or request shortcuts', () => {
    expect(pageSource.split(/\r?\n/).length).toBeLessThanOrEqual(800);
    expect(pageSource).not.toMatch(
      /MobileApi|PrototypeGateway|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(canvasSource).not.toMatch(/<svg|<canvas|data:image\/|e2e\/visual\/references/);
    expect(pageSource).not.toContain('@/e2e/visual/references');
    expect(pageSource).not.toContain('document.querySelector');
  });

  it('defines a strict visual gate, exact request audit, and real keyboard coverage', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    [
      "'08-department-category'",
      "'08-部门子分类-宏观经济.png'",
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
      '# 08 部门子分类—宏观经济',
      'fresh visual',
      '0.0299',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});
