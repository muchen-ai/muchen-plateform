import { describe, expect, it } from 'vitest';
import { mergeReportingDepartmentIntoFixture } from './reporting-department-data';

const fixture = {
  department: { id: 'housing', name: '市住房城乡建设局', owner: '李老师', phone: '138****2026' },
  summary: { total: 13, reported: 8, pending: 3, overdue: 2 },
  tasks: [],
};

describe('reporting department data adapter', () => {
  it('maps department totals and only its tasks without demo ownership details', () => {
    const result = mergeReportingDepartmentIntoFixture(
      fixture,
      {
        id: 12,
        name: '市统计局',
        taskCount: 3,
        submittedTaskCount: 1,
        completionRate: '33.33',
      },
      [
        {
          id: 101,
          deptId: 12,
          status: 10,
          periodValue: '2026-06',
          description: '地区生产总值',
          deadline: '2099-07-28T18:00:00',
        },
        {
          id: 102,
          deptId: 99,
          status: 10,
          periodValue: '2026-06',
          description: '不属于当前部门',
        },
      ],
    );

    expect(result.department).toMatchObject({ id: 12, name: '市统计局', owner: '—', phone: '—' });
    expect(result.summary).toMatchObject({ total: 3, reported: 1, pending: 2, overdue: 0 });
    expect(result.tasks).toHaveLength(1);
    expect(result.tasks[0]).toMatchObject({ id: 101, title: '地区生产总值', status: 'pending' });
  });

  it('returns an explicit empty state when the service has no department data', () => {
    const result = mergeReportingDepartmentIntoFixture(fixture, null, []);

    expect(result.department.name).toBe('—');
    expect(result.summary).toEqual({ total: 0, reported: 0, pending: 0, overdue: 0 });
    expect(result.tasks).toEqual([]);
  });
});
