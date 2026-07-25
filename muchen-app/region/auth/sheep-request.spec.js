import fs from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

class FakeRequest {
  static options = null;
  static requestSuccess = null;
  static responseSuccess = null;
  static responseFail = null;
  static middlewareCalls = [];

  constructor(options) {
    FakeRequest.options = options;
    this.interceptors = {
      request: {
        use(success) {
          FakeRequest.requestSuccess = success;
        },
      },
      response: {
        use(success, fail) {
          FakeRequest.responseSuccess = success;
          FakeRequest.responseFail = fail;
        },
      },
    };
  }

  middleware(config) {
    FakeRequest.middlewareCalls.push(config);
    return Promise.resolve(config);
  }
}

async function importRequest({
  token = 'token-123',
  userStore,
  showAuthModal = vi.fn(),
  regionApiBaseUrl = 'http://localhost:18405',
  refreshTokenResult,
} = {}) {
  vi.resetModules();
  FakeRequest.options = null;
  FakeRequest.requestSuccess = null;
  FakeRequest.responseSuccess = null;
  FakeRequest.responseFail = null;
  FakeRequest.middlewareCalls = [];

  globalThis.uni = {
    getStorageSync: vi.fn((key) => {
      if (key === 'token') return token;
      if (key === 'refresh-token') return 'refresh-123';
      if (key === 'tenant-id') return '';
      return '';
    }),
    showLoading: vi.fn(),
    hideLoading: vi.fn(),
    showToast: vi.fn(),
  };

  const store = vi.fn((name) => {
    if (name === 'user') return userStore || { isLogin: true, logout: vi.fn() };
    return {};
  });
  const authUtil = {
    refreshToken: vi.fn().mockResolvedValue(
      refreshTokenResult || {
        code: 0,
        data: { accessToken: 'new-token', refreshToken: 'new-refresh' },
      },
    ),
  };

  vi.doMock('luch-request', () => ({ default: FakeRequest }));
  vi.doMock('@/sheep/config', () => ({
    apiPath: '/app-api',
    baseUrl: 'http://legacy.example.test',
    regionApiBaseUrl,
    tenantId: '1',
  }));
  vi.doMock('@/sheep/store', () => ({ default: store }));
  vi.doMock('@/sheep/platform', () => ({ default: { name: 'H5' } }));
  vi.doMock('@/sheep/hooks/useModal', () => ({ showAuthModal }));
  vi.doMock('@/sheep/api/member/auth', () => ({
    default: authUtil,
  }));
  vi.doMock('@/sheep/helper/const', () => ({ getTerminal: () => 'h5' }));

  const requestModule = await import('@/sheep/request/index.js');
  return { requestModule, store, showAuthModal, authUtil };
}

describe('sheep Hami request transport', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('uses MUCHEN_REGION_API_BASE_URL as the API base URL', async () => {
    await importRequest();

    expect(FakeRequest.options.baseURL).toBe('http://localhost:18405');
  });

  it('points the local H5 environment at the mobile-enabled Hami source backend', () => {
    const localEnv = fs.readFileSync('.env', 'utf8');

    expect(localEnv).toContain('MUCHEN_REGION_API_BASE_URL=http://localhost:18405');
  });

  it('fails fast when MUCHEN_REGION_API_BASE_URL is missing', async () => {
    await expect(importRequest({ regionApiBaseUrl: '' })).rejects.toThrow('MUCHEN_REGION_API_BASE_URL');
  });

  it('keeps certificate verification enabled for Android requests', async () => {
    await importRequest();

    expect(FakeRequest.options.sslVerify).toBe(true);
  });

  it('sends a single Bearer authorization header from token storage', async () => {
    const sampleToken = ['sample', 'token', '123'].join('-');
    await importRequest({ ['token']: sampleToken });

    const config = FakeRequest.requestSuccess({
      url: '/mobile/overview',
      header: {},
      custom: { auth: false, isToken: true, showLoading: false },
    });

    expect(config.header.Authorization).toBe(`Bearer ${sampleToken}`);
  });

  it('does not duplicate Bearer when token storage already contains a bearer token', async () => {
    const sampleBearer = `Bearer ${['sample', 'token', '123'].join('-')}`;
    await importRequest({ ['token']: sampleBearer });

    const config = FakeRequest.requestSuccess({
      url: '/mobile/overview',
      header: {},
      custom: { auth: false, isToken: true, showLoading: false },
    });

    expect(config.header.Authorization).toBe(sampleBearer);
  });

  it('clears the sheep session and shows login for protected 403 responses', async () => {
    const userStore = { isLogin: true, logout: vi.fn() };
    const showAuthModal = vi.fn();
    await importRequest({ userStore, showAuthModal });

    await expect(FakeRequest.responseSuccess({
      data: { code: 403, msg: '无权限', data: null },
      config: {
        url: '/mobile/overview',
        custom: { showLoading: false, showError: false },
      },
    })).rejects.toMatchObject({ code: 403, msg: '无权限' });

    expect(userStore.logout).toHaveBeenCalled();
    expect(showAuthModal).toHaveBeenCalled();
  });

  it('refreshes on HTTP transport 401 for protected requests', async () => {
    const userStore = { isLogin: true, logout: vi.fn(), setToken: vi.fn() };
    const { authUtil } = await importRequest({ userStore });

    await FakeRequest.responseFail({
      statusCode: 401,
      errMsg: 'request:fail unauthorized',
      data: { msg: 'expired' },
      config: {
        url: '/mobile/overview',
        header: {},
        custom: { showLoading: false, showError: false },
      },
    });

    expect(authUtil.refreshToken).toHaveBeenCalledWith('refresh-123');
    expect(userStore.logout).not.toHaveBeenCalled();
  });

  it('rejects every concurrent waiter and clears session when refresh fails', async () => {
    let resolveRefresh;
    const refreshTokenResult = new Promise((resolve) => {
      resolveRefresh = resolve;
    });
    const userStore = { isLogin: true, logout: vi.fn(), setToken: vi.fn() };
    const showAuthModal = vi.fn();
    await importRequest({ userStore, showAuthModal, refreshTokenResult });

    const first = FakeRequest.responseSuccess({
      data: { code: 401, msg: 'expired', data: null },
      config: {
        url: '/mobile/overview',
        header: {},
        custom: { showLoading: false, showError: false },
      },
    });
    const second = FakeRequest.responseSuccess({
      data: { code: 401, msg: 'expired', data: null },
      config: {
        url: '/mobile/alerts',
        header: {},
        custom: { showLoading: false, showError: false },
      },
    });

    resolveRefresh({ code: 500, msg: 'refresh failed', data: null });
    const results = await Promise.allSettled([first, second]);

    expect(results).toEqual([
      expect.objectContaining({ status: 'rejected' }),
      expect.objectContaining({ status: 'rejected' }),
    ]);
    expect(userStore.logout).toHaveBeenCalled();
    expect(showAuthModal).toHaveBeenCalled();
    expect(FakeRequest.middlewareCalls).toHaveLength(0);
  });

  it('does not refresh on HTTP transport 401 from the login endpoint itself', async () => {
    const userStore = { isLogin: false, logout: vi.fn() };
    const { authUtil, showAuthModal } = await importRequest({ userStore });

    await FakeRequest.responseFail({
      statusCode: 401,
      errMsg: 'request:fail unauthorized',
      data: { msg: '用户名或密码错误' },
      config: {
        url: '/auth/login',
        header: {},
        custom: { showLoading: false, showError: false },
      },
    });

    expect(authUtil.refreshToken).not.toHaveBeenCalled();
    expect(userStore.logout).not.toHaveBeenCalled();
    expect(showAuthModal).not.toHaveBeenCalled();
  });

  it('clears the sheep session and shows login for HTTP transport 403', async () => {
    const userStore = { isLogin: true, logout: vi.fn() };
    const showAuthModal = vi.fn();
    await importRequest({ userStore, showAuthModal });

    await expect(FakeRequest.responseFail({
      statusCode: 403,
      errMsg: 'request:fail forbidden',
      data: { msg: '无权限' },
      config: {
        url: '/mobile/overview',
        header: {},
        custom: { showLoading: false, showError: false },
      },
    })).rejects.toMatchObject({ code: 403, msg: '无权限' });

    expect(userStore.logout).toHaveBeenCalled();
    expect(showAuthModal).toHaveBeenCalled();
  });

  it('does not clear the session for a failed login response itself', async () => {
    const userStore = { isLogin: false, logout: vi.fn() };
    const showAuthModal = vi.fn();
    await importRequest({ userStore, showAuthModal });

    await FakeRequest.responseSuccess({
      data: { code: 403, msg: '用户名或密码错误', data: null },
      config: {
        url: '/auth/login',
        custom: { showLoading: false, showError: false },
      },
    });

    expect(userStore.logout).not.toHaveBeenCalled();
    expect(showAuthModal).not.toHaveBeenCalled();
  });

  it('treats Hami code 200 responses as success without error toast', async () => {
    await importRequest();

    await expect(FakeRequest.responseSuccess({
      data: { code: 200, msg: 'ok', data: { rows: [] } },
      config: {
        url: '/mobile/overview',
        custom: { showLoading: false, showError: true },
      },
    })).resolves.toEqual({ code: 200, msg: 'ok', data: { rows: [] } });

    expect(uni.showToast).not.toHaveBeenCalled();
  });

  it('treats Hami code 200 responses as showSuccess successes', async () => {
    await importRequest();

    await FakeRequest.responseSuccess({
      data: { code: 200, msg: 'ok', data: {} },
      config: {
        url: '/mobile/submit',
        custom: {
          showLoading: false,
          showError: true,
          showSuccess: true,
          successMsg: '保存成功',
        },
      },
    });

    expect(uni.showToast).toHaveBeenCalledWith(expect.objectContaining({
      title: '保存成功',
    }));
  });
});
