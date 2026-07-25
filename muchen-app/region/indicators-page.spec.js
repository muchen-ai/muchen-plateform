import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  createDemoIndicatorDetail,
  createDemoIndicators,
  createIndicatorTrendSeries,
  createIndicatorSummary,
} from './shared/indicator-demo';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('regional indicators page', () => {
  it('uses the compact ledger structure from the approved mobile prototype', () => {
    const source = readSource('pages/region/indicators.vue');
    const styles = readSource('region/shared/indicators.scss');
    const sparkline = readSource('region/components/indicator-sparkline.vue');

    [
      'indicator-summary',
      'indicator-summary__status-strip',
      'indicator-summary__status-total',
      'indicator-summary__status-item',
      'indicator-summary__status-value',
      "'is-missing': summary.missing > 0",
      '已采集',
      '待补齐',
      'indicator-summary__completion-count',
      'indicator-toolbar',
      'indicator-ledger',
      'indicator-row',
      'indicator-row__value',
      'indicator-row__changes',
      'indicator-row__sparkline',
      'indicator-row__status',
      '同比',
      '环比',
      '<indicator-sparkline',
      '<su-progress',
      ':no-data="true"',
      '<su-tabs',
      '<uni-easyinput',
      '<uni-card',
    ].forEach((fragment) => expect(source).toContain(fragment));
    expect(source).not.toContain('indicator-summary__metrics');
    expect(source).not.toContain('indicator-summary__metric');
    expect(source).not.toContain('indicator-card__progress');
    expect(source).not.toContain('查看趋势与填报情况');
    expect(source).not.toContain('<strong>');
    expect(source).not.toContain('region-field-grid');
    expect(sparkline).toContain('<canvas');
    expect(sparkline).toContain('const width = 72');
    expect(styles).toContain('min-height: 86rpx');
  });

  it('falls back to representative demo records without bypassing authorization failures', () => {
    const source = readSource('pages/region/indicators.vue');

    expect(source).toContain('createDemoIndicators');
    expect(source).toContain('createIndicatorSummary');
    expect(source).toContain('isAuthorizationError');
    expect(source).toContain('{ showError: false }');
    expect(source).toContain("errorMessage.value = error?.msg || '当前账号无权访问领导端'");
  });

  it('keeps the indicator demo data in a focused shared module', () => {
    const demoModule = path.join(root, 'region/shared/indicator-demo.js');

    expect(fs.existsSync(demoModule)).toBe(true);
  });

  it('derives stable summary counts from fresh demo records without mutating them', () => {
    const firstRecords = createDemoIndicators();
    const secondRecords = createDemoIndicators();

    expect(createIndicatorSummary(firstRecords)).toEqual({
      total: 10,
      available: 8,
      missing: 2,
      completionRate: 80,
    });
    expect(firstRecords).not.toBe(secondRecords);
    expect(firstRecords[0]).not.toBe(secondRecords[0]);
    expect(firstRecords).toHaveLength(10);
    expect(firstRecords[0]).toMatchObject({
      yearOnYear: 6.8,
      monthOnMonth: 1.2,
    });
    expect(firstRecords[0].trend).toHaveLength(6);
  });

  it('renders a complete indicator detail cockpit and has a safe demo fallback', () => {
    const source = readSource('pages/region/indicator-detail.vue');

    [
      'indicator-detail-summary',
      'indicator-detail-tabs',
      'indicator-detail-chart',
      'indicator-detail-facts',
      'indicator-detail-history',
      'createDemoIndicatorDetail',
      'isAuthorizationError',
      '演示数据',
      '<overview-trend-chart',
      ':no-data="true"',
      '<uni-card',
      '<s-empty',
    ].forEach((fragment) => expect(source).toContain(fragment));
    expect(readSource('region/components/overview-trend-chart.vue')).toContain('<canvas');

    const detail = createDemoIndicatorDetail('GDP');
    expect(detail).toMatchObject({
      code: 'GDP',
      name: '地区生产总值',
      value: 1296.5,
      yearOnYear: 6.8,
      monthOnMonth: 1.2,
    });
    expect(detail.history).toHaveLength(6);
  });

  it('never fabricates comparison years for real indicator history', () => {
    const history = [
      { periodValue: '2026-05', value: 1200 },
      { periodValue: '2026-06', value: 1296.5 },
    ];

    expect(createIndicatorTrendSeries(history, { isDemo: false })).toEqual([
      {
        code: 'actual',
        name: '实际值',
        points: history,
      },
    ]);
    expect(createIndicatorTrendSeries(history, { isDemo: true }).map((series) => series.name)).toEqual([
      '2024年',
      '2025年',
      '2026年',
    ]);
  });

  it('derives the actual month-end date instead of hardcoding day 30', () => {
    const source = readSource('pages/region/indicators.vue');

    expect(source).toContain('new Date(year, month, 0).getDate()');
    expect(source).not.toContain("`${regionStore.periodValue}-30`");
  });
});
