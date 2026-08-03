import { describe, expect, it } from 'vitest';
import { mergeAlertPageIntoFixture, normalizeAlertPage } from './alert-data';

describe('alert live data adapter', () => {
  it('maps Spring alert records into the existing alert card contract', () => {
    expect(
      normalizeAlertPage({
        list: [
          {
            id: 12,
            level: 'HIGH',
            title: '固定资产投资增长率连续回落',
            description: '低于目标 2.4 个百分点',
            source: '市发展改革委',
          },
        ],
        total: 1,
      }),
    ).toEqual([
      {
        id: '12',
        level: 'high',
        label: '较高',
        visualLevel: 'high',
        status: '待处置',
        title: '固定资产投资增长率连续回落',
        value: '—',
        delta: '低于目标 2.4 个百分点',
        department: '市发展改革委',
        time: '—',
        action: '查看并处置',
      },
    ]);
  });

  it('keeps an empty live page honest instead of retaining demo alerts', () => {
    const fixture = {
      summary: { pending: 6, todayAdded: 2, disposedThisMonth: 18 },
      analysis: '演示分析',
      tabs: [
        { level: 'all', count: 32 },
        { level: 'urgent', count: 1 },
        { level: 'high', count: 5 },
        { level: 'watch', count: 26 },
      ],
      alerts: [{ id: 'demo', level: 'urgent' }],
    };

    expect(mergeAlertPageIntoFixture(fixture, { list: [], total: 0 })).toEqual({
      summary: { pending: 0, todayAdded: 0, disposedThisMonth: 0 },
      analysis: '当前期暂无可核验风险预警。',
      tabs: [
        { level: 'all', count: 0 },
        { level: 'urgent', count: 0 },
        { level: 'high', count: 0 },
        { level: 'watch', count: 0 },
      ],
      alerts: [],
    });
  });
});
