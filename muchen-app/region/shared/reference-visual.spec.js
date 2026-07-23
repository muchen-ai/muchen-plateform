import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('regional collection reference visual contract', () => {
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

  it('renders indicators as a searchable mobile indicator ledger', () => {
    const source = readSource('pages/region/indicators.vue');

    [
      'indicator-summary',
      'indicator-toolbar',
      'indicator-card',
      'indicator-card__progress',
      '指标台账',
      '当前期采集完整率',
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('renders alerts with severity, evidence and source hierarchy', () => {
    const source = readSource('pages/region/alerts.vue');

    ['risk-overview', 'risk-record', 'risk-record__rail', '预警依据', '关联指标'].forEach(
      (fragment) => expect(source).toContain(fragment),
    );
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

  it('uses the same reference hierarchy on all read-only detail pages', () => {
    const files = [
      'pages/region/indicator-detail.vue',
      'pages/region/alert-detail.vue',
      'pages/region/department-detail.vue',
      'pages/region/brief.vue',
    ];

    files.forEach((file) => {
      const source = readSource(file);
      expect(source, file).toContain('region-detail-hero');
      expect(source, file).toContain('region-section-heading');
    });
  });
});
