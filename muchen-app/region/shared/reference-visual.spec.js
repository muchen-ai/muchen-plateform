import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('regional collection reference visual contract', () => {
  it('uses explicit custom-navigation headers across every primary data page', async () => {
    const primaryPages = {
      'pages/region/indicators.vue': ['data-sector-header', 'fixture.header.title'],
      'pages/region/alerts.vue': ['alert-overview-header', '数据预警'],
      'pages/region/departments.vue': ['<region-topbar', '部门专题'],
    };

    Object.entries(primaryPages).forEach(([file, headerFragments]) => {
      const source = readSource(file);
      headerFragments.forEach((fragment) => expect(source, file).toContain(fragment));
      expect(source, file).toContain('<s-layout navbar="none"');
      expect(source, file).toContain('navbar="none"');
    });

    const departments = readSource('pages/region/departments.vue');
    const topbar = readSource('region/components/region-topbar.vue');
    const overview = readSource('pages/index/index.vue');
    const { createHomeFixture } = await import('../mock/home.js');
    expect(departments).toContain(
      "import RegionTopbar from '@/region/components/region-topbar.vue'",
    );
    expect(topbar).toContain('区域智能问数');
    expect(topbar).toContain('region-topbar__city');
    expect(overview).toContain('fixture.displayCity');
    expect(createHomeFixture().displayCity).toMatch(/市$/);
    expect(createHomeFixture().displayCity).not.toBe('某市');
    expect(topbar).not.toContain('某市');
    expect(overview).not.toContain('某市');
    expect(topbar).toContain('notification');
  });

  it('uses the prototype 30 profile hero instead of the legacy regional topbar', () => {
    const source = readSource('pages/index/user.vue');

    [
      'profile-hero',
      'profile-identity',
      'profile-stat-grid',
      'urgent-task',
      'service-card',
      'navbar="none"',
    ].forEach((fragment) => expect(source).toContain(fragment));
    expect(source).not.toContain('<region-topbar');
  });

  it('uses the collection platform visual tokens and compact data primitives', () => {
    const source = readSource('region/shared/page.scss');

    [
      '--region-reference-navy',
      '--region-reference-blue',
      '--region-reference-border',
      '.region-toolbar',
      '.region-data-card',
      '.region-field-grid',
      '.region-status-dot',
      '.region-section-heading',
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('renders indicators as a searchable sector and department data browser', () => {
    const source = readSource('pages/region/indicators.vue');

    [
      'role="searchbox"',
      '@confirm="submitSearch"',
      'data-sector-tabs',
      'data-sector-grid',
      'data-sector-card',
      'IndicatorDepartmentList',
      'IndicatorSearchEmpty',
      "fixture.scene === 'search-results'",
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('renders alerts with summary, AI analysis and severity-filter hierarchy', () => {
    const source = readSource('pages/region/alerts.vue');

    [
      'alert-overview-summary',
      'alert-overview-ai',
      'alert-overview-tabs',
      'alert-overview-list',
      'alert-overview-card',
      'fixture.analysis',
      'visibleAlerts',
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('renders department topics as a matrix and reporting ledger', () => {
    const source = readSource('pages/region/departments.vue');

    [
      'department-overview',
      'department-matrix',
      'department-ledger',
      '部门填报台账',
      '总体完成率',
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('uses an explicit custom-navigation hierarchy on all read-only detail pages', () => {
    const files = {
      'pages/region/indicator-detail.vue': [
        'indicator-detail-header',
        'indicator-detail-summary',
      ],
      'pages/region/alert-detail.vue': ['alert-detail-header', 'alert-detail-card'],
      'pages/region/department-detail.vue': ['department-header', 'department-summary'],
      'pages/region/brief.vue': ['<region-detail-topbar', 'region-section-heading'],
    };

    Object.entries(files).forEach(([file, hierarchyFragments]) => {
      const source = readSource(file);
      hierarchyFragments.forEach((fragment) => expect(source, file).toContain(fragment));
      expect(source, file).toContain('<s-layout');
      expect(source, file).toContain('navbar="none"');
    });

    expect(readSource('pages/region/brief.vue')).toContain(
      "import RegionDetailTopbar from '@/region/components/region-detail-topbar.vue'",
    );
  });
});
