import { beforeEach, describe, expect, it, vi } from 'vitest';

const getAlert = vi.fn();
const getStore = vi.fn(() => ({ periodValue: '2026-06' }));

vi.mock('@/sheep/api/region/mobile', () => ({ default: { getAlert } }));
vi.mock('@/sheep', () => ({ default: { $store: getStore } }));
vi.mock('./indicator-data', () => ({ isLiveRegionDataMode: () => true }));
vi.mock('./view-state', () => ({
  isAuthorizationError: (error) => error?.code === 401 || error?.statusCode === 403,
  unwrapMobileResponse: (response) => {
    if (response?.code !== 0 && response?.code !== 200) throw new Error(response?.msg || 'failed');
    return response.data;
  },
}));

describe('loadAlertDetailFixture', () => {
  beforeEach(() => {
    getAlert.mockReset();
  });

  it('loads a numeric alert id from the current period', async () => {
    getAlert.mockResolvedValue({
      code: 0,
      data: {
        id: 42,
        periodValue: '2026-06',
        level: 'urgent',
        title: '投资增速异常',
        description: '项目转化偏慢。',
        source: '市发展改革委',
      },
    });
    const { loadAlertDetailFixture } = await import('./alert-detail-live');
    const result = await loadAlertDetailFixture({ id: '42' }, { id: 'demo' });

    expect(getAlert).toHaveBeenCalledWith('42', '2026-06', { showError: false });
    expect(result.isDemo).toBe(false);
    expect(result.error).toBeNull();
    expect(result.fixture.indicatorName).toBe('投资增速异常');
  });

  it('rejects prototype string ids without calling the API', async () => {
    const { loadAlertDetailFixture } = await import('./alert-detail-live');
    const result = await loadAlertDetailFixture({ id: 'fixed-asset-investment' }, { id: 'demo' });

    expect(getAlert).not.toHaveBeenCalled();
    expect(result.isDemo).toBe(false);
    expect(result.error).toEqual({ kind: 'network', message: '当前预警暂无可核验详情' });
  });

  it('returns authorization state instead of a demo fallback', async () => {
    getAlert.mockRejectedValue({ statusCode: 403 });
    const { loadAlertDetailFixture } = await import('./alert-detail-live');
    const result = await loadAlertDetailFixture({ id: '42' }, { id: 'demo' });

    expect(result.isDemo).toBe(false);
    expect(result.error).toEqual({ kind: 'authorization', message: '当前账号暂无预警详情访问权限' });
  });
});
