import { describe, expect, it } from 'vitest';
import { createOverviewTrendSeries } from './overview-trend';

describe('createOverviewTrendSeries', () => {
  it('keeps at most three real indicator series and six chronological points', () => {
    const details = [
      {
        code: 'gdp',
        name: '地区生产总值',
        trend: [
          { periodValue: '2026-06', value: '106' },
          { periodValue: '2026-04', value: '102' },
          { periodValue: '2026-05', value: '104' },
        ],
      },
      {
        code: 'industry',
        name: '工业增加值',
        trend: [{ periodValue: '2026-06', value: 8.1 }],
      },
      {
        code: 'investment',
        name: '固定资产投资',
        trend: [{ periodValue: '2026-06', value: 7.2 }],
      },
      {
        code: 'retail',
        name: '社会消费品零售总额',
        trend: [{ periodValue: '2026-06', value: 5.4 }],
      },
    ];

    const result = createOverviewTrendSeries(details);

    expect(result).toHaveLength(3);
    expect(result[0]).toEqual({
      code: 'gdp',
      name: '地区生产总值',
      points: [
        { periodValue: '2026-04', value: 102 },
        { periodValue: '2026-05', value: 104 },
        { periodValue: '2026-06', value: 106 },
      ],
    });
  });

  it('drops invalid values without mutating source details', () => {
    const details = [
      {
        code: 'gdp',
        name: '地区生产总值',
        trend: [
          { periodValue: '2026-01', value: null },
          { periodValue: '2026-02', value: 'not-a-number' },
          { periodValue: '2026-03', value: '120.5' },
        ],
      },
    ];
    const snapshot = structuredClone(details);

    expect(createOverviewTrendSeries(details)).toEqual([
      {
        code: 'gdp',
        name: '地区生产总值',
        points: [{ periodValue: '2026-03', value: 120.5 }],
      },
    ]);
    expect(details).toEqual(snapshot);
  });
});
