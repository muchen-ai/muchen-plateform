import { describe, expect, it } from 'vitest';
import {
  createEmptyReportingProgressFixture,
  mergeReportingProgressOverview,
} from './reporting-progress-data';

describe('reporting progress live data adapter', () => {
  it('maps the Spring overview summary and departments into the existing progress shape', () => {
    const result = mergeReportingProgressOverview(
      {
        periodValue: '2026-06',
        taskCount: 12,
        submittedTaskCount: 9,
        completionRate: '75.00%',
        departments: [
          {
            id: 7,
            name: '市统计局',
            taskCount: 4,
            submittedTaskCount: 4,
            completionRate: '100.00%',
          },
          {
            id: 8,
            name: '市财政局',
            taskCount: 8,
            submittedTaskCount: 5,
            completionRate: '62.50%',
          },
        ],
      },
      '2026-06',
    );

    expect(result).toEqual({
      period: '2026年6月重点指标上报',
      summary: {
        completion: 75,
        reported: 9,
        pending: 3,
        overdue: 0,
        remaining: '暂无截止时间',
      },
      departments: [
        {
          id: 7,
          name: '市统计局',
          reported: 4,
          total: 4,
          completion: 100,
          status: '正常',
          pending: 0,
          overdue: 0,
        },
        {
          id: 8,
          name: '市财政局',
          reported: 5,
          total: 8,
          completion: 63,
          status: '待填3',
          pending: 3,
          overdue: 0,
        },
      ],
    });
  });

  it('does not fabricate departments when the live overview is empty', () => {
    expect(mergeReportingProgressOverview({ taskCount: 0 }, '2026-06')).toEqual({
      period: '2026年6月重点指标上报',
      summary: {
        completion: 0,
        reported: 0,
        pending: 0,
        overdue: 0,
        remaining: '暂无截止时间',
      },
      departments: [],
    });
  });

  it('creates a safe empty fixture for a failed live request', () => {
    expect(createEmptyReportingProgressFixture('2026-07')).toEqual({
      period: '2026年7月重点指标上报',
      summary: {
        completion: 0,
        reported: 0,
        pending: 0,
        overdue: 0,
        remaining: '暂无截止时间',
      },
      departments: [],
    });
  });
});
