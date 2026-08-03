import { describe, expect, it, vi } from 'vitest';

async function importApi(request) {
  vi.resetModules();
  vi.doMock('@/sheep/request', () => ({ default: request }));
  return {
    mobile: (await import('@/sheep/api/region/mobile.js')).default,
    report: (await import('@/sheep/api/region/report.js')).default,
  };
}

describe('Spring eco reporting API adapters', () => {
  it('uses the standard eco mobile read endpoints', async () => {
    const request = vi.fn().mockResolvedValue({ code: 0, data: {} });
    const { mobile } = await importApi(request);

    await mobile.getOverview('2026-06');
    await mobile.getIndicators({ pageNo: 1, pageSize: 10 });
    await mobile.getIndicator('GDP/01', '2026-06');
    await mobile.getAlerts({ pageNo: 1 });
    await mobile.getAlert(3, '2026-06');
    await mobile.getDepartments('2026-06');
    await mobile.getDepartment(9, '2026-06');
    await mobile.getBrief('2026-06');

    expect(request.mock.calls.map(([config]) => config.url)).toEqual([
      '/admin-api/eco/mobile/overview',
      '/admin-api/eco/mobile/indicator/page',
      '/admin-api/eco/mobile/indicator/get',
      '/admin-api/eco/mobile/alert/page',
      '/admin-api/eco/mobile/alert/get',
      '/admin-api/eco/mobile/department/list',
      '/admin-api/eco/mobile/department/get',
      '/admin-api/eco/mobile/brief',
    ]);
    expect(request.mock.calls.every(([config]) => config.custom.auth)).toBe(true);
  });

  it('uses scoped report endpoints for mobile draft, submit and attachments', async () => {
    const request = vi.fn().mockResolvedValue({ code: 0, data: {} });
    const { report } = await importApi(request);

    await report.getMyTaskPage({ pageNo: 1 });
    await report.getTask(8);
    await report.save({ taskId: 8, fields: [] });
    await report.submit({ taskId: 8 });
    await report.uploadAttachment({ taskId: 8, filePath: '/tmp/a.txt' });
    await report.listAttachments(8);
    await report.deleteAttachment(12);

    expect(request.mock.calls.map(([config]) => config.url)).toEqual([
      '/admin-api/eco/mobile/report/my-task-page',
      '/admin-api/eco/mobile/report/get',
      '/admin-api/eco/mobile/report/save',
      '/admin-api/eco/mobile/report/submit',
      '/admin-api/eco/mobile/report/attachment/upload',
      '/admin-api/eco/mobile/report/attachment/list',
      '/admin-api/eco/mobile/report/attachment/delete',
    ]);
  });
});
