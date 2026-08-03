import { describe, expect, it } from 'vitest';
import {
  isLiveRegionDataMode,
  normalizeIndicatorPage,
  normalizeDepartmentList,
} from './indicator-data';

describe('indicator live data adapter', () => {
  it('only enables live mode when the explicit api mode is selected', () => {
    expect(isLiveRegionDataMode('api')).toBe(true);
    expect(isLiveRegionDataMode('mock')).toBe(false);
    expect(isLiveRegionDataMode('')).toBe(false);
  });

  it('normalizes the Spring page envelope without leaking server field names', () => {
    expect(
      normalizeIndicatorPage({
        list: [
          {
            id: 7,
            name: '地区生产总值',
            code: 'GDP',
            unit: '亿元',
            deptName: '市统计局',
            status: 1,
          },
        ],
        total: 1,
      }),
    ).toEqual({
      total: 1,
      list: [
        {
          id: '7',
          title: '地区生产总值',
          meta: '市统计局 · GDP',
          update: '单位：亿元',
          icon: 'bars',
          color: '#2c63ea',
          destination: {
            path: '/pages/region/indicator-detail',
            prototypeScene: 'regional-gdp',
            code: 'GDP',
          },
        },
      ],
    });
  });

  it('normalizes department summaries for the existing department list', () => {
    expect(
      normalizeDepartmentList([
        {
          id: 4,
          name: '市统计局',
          indicatorCount: 27,
          taskCount: 10,
          submittedTaskCount: 8,
          completionRate: '80%',
        },
      ]),
    ).toEqual([
      {
        id: '4',
        name: '市统计局',
        description: '27项指标 · 10项任务',
        count: 27,
        completionRate: 80,
        submitted: 8,
        total: 10,
        icon: 'building',
        color: '#2568e9',
        destination: {
          path: '/pages/region/department-detail',
          prototypeScene: 'statistics-bureau',
        },
      },
    ]);
  });
});
