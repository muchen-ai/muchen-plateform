import { afterEach, describe, expect, it, vi } from 'vitest';

const importLive = async ({ response, error } = {}) => {
  vi.resetModules();
  vi.stubEnv('MUCHEN_REGION_DATA_MODE', 'api');
  const mobileApi = {
    getOverview: error
      ? vi.fn().mockRejectedValue(error)
      : vi.fn().mockResolvedValue(response || { code: 0, data: {} }),
  };
  vi.doMock('@/sheep', () => ({
    default: { $store: () => ({ periodValue: '2026-06' }) },
  }));
  vi.doMock('@/sheep/api/region/mobile', () => ({ default: mobileApi }));
  return {
    live: await import('./reporting-progress-live'),
    mobileApi,
  };
};

afterEach(() => {
  vi.clearAllMocks();
  vi.doUnmock('@/sheep');
  vi.doUnmock('@/sheep/api/region/mobile');
  vi.unstubAllEnvs();
});

describe('reporting progress live data loader', () => {
  it('loads progress from the Spring overview endpoint in api mode', async () => {
    const { live, mobileApi } = await importLive({
      response: {
        code: 0,
        data: {
          periodValue: '2026-06',
          taskCount: 2,
          submittedTaskCount: 1,
          completionRate: '50.00%',
          departments: [],
        },
      },
    });

    await expect(live.loadReportingProgress()).resolves.toMatchObject({
      isDemo: false,
      error: null,
      fixture: expect.objectContaining({
        period: '2026年6月重点指标上报',
        summary: expect.objectContaining({ completion: 50, pending: 1 }),
        departments: [],
      }),
    });
    expect(mobileApi.getOverview).toHaveBeenCalledWith('2026-06');
  });

  it('returns a real empty state instead of demo rows when the live request fails', async () => {
    const { live } = await importLive({ error: { statusCode: 503 } });

    await expect(live.loadReportingProgress()).resolves.toMatchObject({
      isDemo: false,
      fixture: expect.objectContaining({
        period: '2026年6月重点指标上报',
        departments: [],
      }),
      error: { kind: 'network', message: '实时填报进度暂不可用' },
    });
  });
});
