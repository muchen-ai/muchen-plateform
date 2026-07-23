import { describe, expect, it } from 'vitest';

import {
  createDemoOverview,
  createDemoTrendSeries,
  hasOverviewContent,
} from './overview-demo';

describe('overview demo fallback', () => {
  it('only treats a successful overview with real business collections as populated', () => {
    expect(hasOverviewContent({})).toBe(false);
    expect(hasOverviewContent({ headlineIndicators: [] })).toBe(false);
    expect(hasOverviewContent({ headlineIndicators: [{ code: 'gdp' }] })).toBe(true);
    expect(hasOverviewContent({ alerts: [{ id: 'a-1' }] })).toBe(true);
    expect(hasOverviewContent({ topics: [{ id: 'd-1' }] })).toBe(true);
  });

  it('provides a complete, replaceable prototype dataset when the API returns no data', () => {
    const overview = createDemoOverview('2026-06');

    expect(overview.headlineIndicators).toHaveLength(3);
    expect(overview.alerts).toHaveLength(2);
    expect(overview.topics.map((topic) => topic.name)).toEqual([
      '水利局',
      '招商局',
      '统计局',
      '发改委',
    ]);
    expect(overview.insight.summary).toContain('工业增加值累计同比增长 6.8%');
    expect(overview.reportingQuality).toMatchObject({
      completionRate: 76,
      submitted: 38,
      total: 50,
      deadlineLabel: '截至 07-23 09:30',
    });
  });

  it('provides three comparable six-month trend series with prototype annotations', () => {
    const series = createDemoTrendSeries();

    expect(series.map((item) => item.name)).toEqual(['2024年', '2025年', '2026年']);
    expect(series.every((item) => item.points.length === 6)).toBe(true);
    expect(series[2].points.filter((point) => point.annotation)).toMatchObject([
      { annotation: '6.8%', annotationName: '工业增加值' },
      { annotation: '8.5%', annotationName: '固定资产投资' },
      { annotation: '5.4%', annotationName: '社会消费品零售总额' },
    ]);
  });
});
