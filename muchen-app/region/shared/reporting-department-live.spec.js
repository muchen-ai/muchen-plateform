import { describe, expect, it, vi } from 'vitest';
import { loadReportingDepartment } from './reporting-department-live';

vi.mock('@/sheep', () => ({
  default: { $store: () => ({ periodValue: '2026-06' }) },
}));
vi.mock('@/sheep/api/region/mobile', () => ({
  default: { getDepartment: vi.fn(), getDepartments: vi.fn() },
}));
vi.mock('@/sheep/api/region/report', () => ({
  default: { getMyTaskPage: vi.fn() },
}));
vi.mock('./indicator-data', () => ({ isLiveRegionDataMode: () => true }));

import MobileApi from '@/sheep/api/region/mobile';
import ReportApi from '@/sheep/api/region/report';

describe('reporting department live loader', () => {
  it('loads department summary and scoped task rows', async () => {
    MobileApi.getDepartment.mockResolvedValue({
      code: 200,
      data: { id: 12, name: '市统计局', taskCount: 2, submittedTaskCount: 1 },
    });
    ReportApi.getMyTaskPage.mockResolvedValue({
      code: 200,
      data: {
        list: [
          { id: 1, deptId: 12, status: 10, periodValue: '2026-06', description: '地区生产总值' },
          { id: 2, deptId: 99, status: 10, periodValue: '2026-06', description: '其他部门' },
        ],
      },
    });

    const result = await loadReportingDepartment({ id: '12' }, { initialFilter: 'all' });

    expect(result.isDemo).toBe(false);
    expect(result.error).toBeNull();
    expect(result.fixture.department.name).toBe('市统计局');
    expect(result.fixture.tasks.map((task) => task.id)).toEqual([1]);
  });

  it('returns a user-visible network error without demo fallback on failure', async () => {
    MobileApi.getDepartment.mockRejectedValue(new Error('offline'));

    const result = await loadReportingDepartment({ id: '12' }, { initialFilter: 'all' });

    expect(result.isDemo).toBe(false);
    expect(result.fixture.tasks).toEqual([]);
    expect(result.error.kind).toBe('network');
  });
});
