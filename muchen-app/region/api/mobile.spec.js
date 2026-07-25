import { beforeEach, describe, expect, it, vi } from 'vitest';

async function importApiWithRequest(request) {
  vi.resetModules();
  vi.doMock('@/sheep/request', () => ({ default: request }));
  return (await import('@/sheep/api/region/mobile.js')).default;
}

describe('regional mobile read API', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the existing backend envelope and sends the shared period to overview', async () => {
    const envelope = { code: 200, msg: 'ok', data: { periodValue: '2026-06' } };
    const request = vi.fn().mockResolvedValue(envelope);
    const api = await importApiWithRequest(request);

    await expect(api.getOverview('2026-06')).resolves.toBe(envelope);
    expect(request).toHaveBeenCalledWith({
      url: '/mobile/overview',
      method: 'GET',
      params: { periodValue: '2026-06' },
      custom: { auth: true, showError: false },
    });
  });

  it('allows indicator lists to suppress transport toasts while using a local demo fallback', async () => {
    const request = vi.fn().mockResolvedValue({ code: 200, msg: 'ok', data: { records: [] } });
    const api = await importApiWithRequest(request);
    const params = { periodValue: '2026-06', current: 1, size: 100 };

    await api.getIndicators(params, { showError: false });

    expect(request).toHaveBeenCalledWith({
      url: '/mobile/indicators',
      method: 'GET',
      params,
      custom: { auth: true, showError: false },
    });
  });

  it.each([
    [
      'getAlerts',
      [{ periodValue: '2026-06', current: 1, size: 10 }, { showError: false }],
      '/mobile/alerts',
      { periodValue: '2026-06', current: 1, size: 10 },
    ],
    [
      'getAlert',
      ['alert-1', '2026-06', { showError: false }],
      '/mobile/alerts/alert-1',
      { periodValue: '2026-06' },
    ],
    [
      'getDepartments',
      ['2026-06', { showError: false }],
      '/mobile/departments',
      { periodValue: '2026-06' },
    ],
    [
      'getDepartment',
      ['dept-1', '2026-06', { showError: false }],
      '/mobile/departments/dept-1',
      { periodValue: '2026-06' },
    ],
    [
      'getBrief',
      ['2026-06', { showError: false }],
      '/mobile/brief',
      { periodValue: '2026-06' },
    ],
  ])('allows %s to suppress transport error toasts', async (method, args, url, params) => {
    const request = vi.fn().mockResolvedValue({ code: 200, msg: 'ok', data: null });
    const api = await importApiWithRequest(request);

    await api[method](...args);

    expect(request).toHaveBeenCalledWith({
      url,
      method: 'GET',
      params,
      custom: { auth: true, showError: false },
    });
  });

  it.each([
    [
      'getIndicators',
      [{ periodValue: '2026-06', current: 2, size: 10, keyword: '生产总值' }],
      '/mobile/indicators',
      { periodValue: '2026-06', current: 2, size: 10, keyword: '生产总值' },
    ],
    [
      'getIndicator',
      ['GDP/01', '2026-06'],
      '/mobile/indicators/GDP%2F01',
      { periodValue: '2026-06' },
    ],
    [
      'getAlerts',
      [{ periodValue: '2026-06', severity: 'warning', current: 1, size: 10 }],
      '/mobile/alerts',
      { periodValue: '2026-06', severity: 'warning', current: 1, size: 10 },
    ],
    ['getAlert', ['alert/1', '2026-06'], '/mobile/alerts/alert%2F1', { periodValue: '2026-06' }],
    ['getDepartments', ['2026-06'], '/mobile/departments', { periodValue: '2026-06' }],
    [
      'getDepartment',
      ['dept/1', '2026-06'],
      '/mobile/departments/dept%2F1',
      { periodValue: '2026-06' },
    ],
    ['getBrief', ['2026-06'], '/mobile/brief', { periodValue: '2026-06' }],
  ])('maps %s to the existing read endpoint', async (method, args, url, params) => {
    const request = vi.fn().mockResolvedValue({ code: 200, msg: 'ok', data: null });
    const api = await importApiWithRequest(request);

    await api[method](...args);

    expect(request).toHaveBeenCalledWith({
      url,
      method: 'GET',
      params,
      custom: { auth: true },
    });
  });

  it('contains no token or session implementation outside sheep request', async () => {
    const request = vi.fn();
    await importApiWithRequest(request);
    const source = await import('node:fs').then(({ readFileSync }) =>
      readFileSync(`${process.cwd()}/sheep/api/region/mobile.js`, 'utf8'),
    );

    expect(source).not.toMatch(/getStorageSync|setStorageSync|regional-token|Authorization/);
  });
});
