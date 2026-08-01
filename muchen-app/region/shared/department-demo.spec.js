import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const helperPath = path.join(root, 'region/shared/department-demo.js');
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const loadDemoModule = async () => {
  expect(fs.existsSync(helperPath), 'department-demo.js should exist').toBe(true);
  return import('./department-demo.js');
};

describe('department demo fallback', () => {
  it('provides the six reference department topics with recognizable covers', async () => {
    const { createDemoDepartments } = await loadDemoModule();
    const departments = createDemoDepartments('2026-06');

    expect(departments).toHaveLength(6);
    expect(departments.map((department) => department.name)).toEqual([
      '水利局',
      '招商局',
      '统计局',
      '发改委',
      '工信局',
      '商务局',
    ]);
    expect(departments.every((department) => department.cover?.startsWith('/static/'))).toBe(true);
    expect(departments.every((department) => department.isDemo)).toBe(true);
  });

  it('creates a fresh water-department detail matching the approved reference screen', async () => {
    const { createDemoDepartment } = await loadDemoModule();
    const first = createDemoDepartment('demo-water', '2026-06');
    const second = createDemoDepartment('demo-water', '2026-06');

    expect(first).toMatchObject({
      id: 'demo-water',
      name: '水利局',
      subtitle: '水情监测 · 工程运行 · 防汛调度',
      periodValue: '2026-06',
      isDemo: true,
    });
    expect(first.keyIndicators).toHaveLength(3);
    expect(first.trendSeries).toHaveLength(3);
    expect(first.trendSeries.every((series) => series.points.length === 6)).toBe(true);
    expect(first.reportingQuality).toMatchObject({
      dataTimeliness: 98,
      dataCompleteness: 96,
      logicalPassRate: 97,
    });

    first.keyIndicators[0].value = 'changed';
    expect(second.keyIndicators[0].value).toBe(12.45);
  });

  it('keeps valid API data and substitutes demo data only for failures or empty payloads', async () => {
    const { resolveDepartmentCollection, resolveDepartmentDetail } = await loadDemoModule();
    const realDepartments = [{ id: 'real-water', name: '真实水务局', completionRate: 88 }];
    const realDetail = { id: 'real-water', name: '真实水务局', indicators: [{ code: 'A' }] };

    expect(resolveDepartmentCollection(realDepartments, '2026-06')).toEqual(realDepartments);
    expect(resolveDepartmentDetail(realDetail, 'real-water', '2026-06')).toEqual(realDetail);
    expect(resolveDepartmentCollection([], '2026-06')).toHaveLength(6);
    expect(resolveDepartmentDetail(null, 'demo-water', '2026-06')).toMatchObject({
      name: '水利局',
      isDemo: true,
    });
  });
});

describe('department reference page contract', () => {
  it('renders the department topic screen as a compact two-column cover matrix', () => {
    const source = readSource('pages/region/departments.vue');

    [
      '<s-layout',
      '<region-topbar',
      'navbar="none"',
      '<s-menu-grid',
      '<uni-icons',
      '<su-progress',
      '<s-empty',
      'department-topic-header',
      'department-topic-grid',
      'backgroundUrl',
      'department.id ?? department.code ?? department.name',
      'createDemoDepartments',
      '演示数据',
      ':period-value="regionStore.periodValue"',
      '@period-change="changePeriod"',
      'isAuthorizationError',
      'requestSequence',
      'requestedPeriod',
    ].forEach((fragment) => expect(source).toContain(fragment));
    expect(source).not.toContain('if (!ensureLogin() || loading.value) return');
    expect(source).not.toContain('department-topic-header__subtitle');
    expect(source).not.toContain('<uni-card\n        class="department-topic-header');
  });

  it('renders the approved statistics department profile and responsibility ledger', () => {
    const source = readSource('pages/region/department-detail.vue');

    [
      '<s-layout',
      ':tabbar="detailTabbar"',
      '<uni-card',
      '<uni-list',
      '<uni-icons',
      '<su-progress',
      '<s-empty',
      'department-profile',
      'department-summary',
      'department-categories',
      'department-updates',
      'department-contact',
      'createStatisticsDepartmentFixture',
      'resolveDepartmentDetail',
      "id.value.startsWith('demo-')",
      'isAuthorizationError',
      "showAuthModal('accountLogin')",
    ].forEach((fragment) => expect(source).toContain(fragment));
  });
});
