import { describe, expect, it, vi } from 'vitest';
import { createRegionalApi } from './client';

describe('regional API client', () => {
  it('sends the stored backend token to the mobile overview endpoint', async () => {
    const request = vi.fn().mockResolvedValue({ code: 200, data: { periodValue: '2026-06' } });
    const api = createRegionalApi({
      baseUrl: 'https://api.example.test',
      request,
      getToken: () => 'token-123',
      clearSession: vi.fn(),
    });

    await expect(api.getOverview('2026-06')).resolves.toEqual({ periodValue: '2026-06' });
    expect(request).toHaveBeenCalledWith(expect.objectContaining({
      url: 'https://api.example.test/mobile/overview?periodValue=2026-06',
      method: 'GET',
      header: { Authorization: 'Bearer token-123' },
    }));
  });

  it('clears the mobile session when the backend reports an expired token', async () => {
    const clearSession = vi.fn();
    const api = createRegionalApi({
      baseUrl: 'https://api.example.test',
      request: vi.fn().mockResolvedValue({ code: 401, msg: 'expired', data: null }),
      getToken: () => 'token-123',
      clearSession,
    });

    await expect(api.getOverview('2026-06')).rejects.toThrow('expired');
    expect(clearSession).toHaveBeenCalledOnce();
  });

  it('clears the session when the backend rejects a non-leadership account', async () => {
    const clearSession = vi.fn();
    const api = createRegionalApi({
      baseUrl: 'https://api.example.test',
      request: vi.fn().mockResolvedValue({ code: 403, msg: '无权限' }),
      getToken: () => 'reporter-token',
      clearSession,
    });

    await expect(api.getAlerts({ periodValue: '2026-06' })).rejects.toThrow('无权限');
    expect(clearSession).toHaveBeenCalledOnce();
  });

  it('posts credentials only to the existing backend login endpoint', async () => {
    const request = vi.fn().mockResolvedValue({ code: 200, data: {} });
    const api = createRegionalApi({
      baseUrl: 'https://api.example.test',
      request,
      getToken: () => '',
      clearSession: vi.fn(),
    });

    await expect(api.login({ userName: 'leader', password: '' })).resolves.toEqual({});
    expect(request).toHaveBeenCalledWith(expect.objectContaining({
      url: 'https://api.example.test/auth/login',
      method: 'POST',
      data: { userName: 'leader', password: '' },
      header: {},
    }));
  });

  it('keeps an invalid login response on the login page for an inline error', async () => {
    const clearSession = vi.fn();
    const api = createRegionalApi({
      baseUrl: 'https://api.example.test',
      request: vi.fn().mockResolvedValue({ code: 401, msg: '用户名或密码错误' }),
      getToken: () => '',
      clearSession,
    });

    await expect(api.login({ userName: 'leader', password: 'wrong' })).rejects.toThrow('用户名或密码错误');
    expect(clearSession).not.toHaveBeenCalled();
  });
});
