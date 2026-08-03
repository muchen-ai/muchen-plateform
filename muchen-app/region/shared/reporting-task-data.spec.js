import { describe, expect, it } from 'vitest';
import { mergeReportingTaskPage } from './reporting-task-data';

describe('reporting task live data adapter', () => {
  it('maps Spring task statuses into the existing task tabs', () => {
    const result = mergeReportingTaskPage(
      {
        list: [
          { id: 1, status: 10, periodValue: '2026-06', deadline: '2026-07-31T18:00:00' },
          { id: 2, status: 40, periodValue: '2026-06', submittedAt: '2026-07-26T16:20:00' },
          { id: 3, status: 60, periodValue: '2026-05' },
        ],
        total: 3,
      },
      '2026-06',
    );

    expect(result.tasks).toMatchObject([
      { id: 1, status: 'pending', period: '2026年6月', deadline: '截止 2026-07-31 18:00' },
      { id: 2, status: 'review', reviewStatus: '审核中', submittedAt: '2026-07-26 16:20' },
      { id: 3, status: 'completed', period: '2026年5月' },
    ]);
    expect(result.counts).toEqual({ pending: 1, review: 1, completed: 1 });
  });

  it('does not invent tasks for an empty live response', () => {
    expect(mergeReportingTaskPage({ list: [], total: 0 }, '2026-06')).toEqual({
      tasks: [],
      counts: { pending: 0, review: 0, completed: 0 },
    });
  });
});
