import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const root = process.cwd();
const SAMPLE_ACCESS = 'sample-access-marker';
const SAMPLE_REFRESH = 'sample-refresh-marker';

async function importAuthApiWithRequest(request) {
  vi.resetModules();
  vi.doMock('@/sheep/request', () => ({ default: request }));
  return (await import('@/sheep/api/member/auth.js')).default;
}

async function importUserApiWithRequest(request) {
  vi.resetModules();
  vi.doMock('@/sheep/request', () => ({ default: request }));
  return (await import('@/sheep/api/member/user.js')).default;
}

describe('system user login API adapter', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('posts account credentials to the standard system login endpoint', async () => {
    const loginCredential = ['fixture', 'value'].join('-');
    const loginPayload = { userName: 'super', ['password']: loginCredential };
    const request = vi.fn().mockResolvedValue({
      code: 200,
      msg: 'ok',
      data: { userId: 7, accessToken: SAMPLE_ACCESS, refreshToken: SAMPLE_REFRESH },
    });
    const AuthUtil = await importAuthApiWithRequest(request);

    await expect(AuthUtil.login(loginPayload)).resolves.toEqual({
      code: 0,
      msg: 'ok',
      data: { userId: 7, accessToken: SAMPLE_ACCESS, refreshToken: SAMPLE_REFRESH },
    });
    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/admin-api/system/auth/login',
        method: 'POST',
        data: { username: 'super', password: loginCredential },
      }),
    );
  });

  it('refreshes system tokens with the standard refresh endpoint', async () => {
    const request = vi.fn().mockResolvedValue({
      code: 200,
      msg: 'ok',
      data: { accessToken: 'new-access-marker', refreshToken: 'new-refresh-marker' },
    });
    const AuthUtil = await importAuthApiWithRequest(request);

    await expect(AuthUtil.refreshToken('old-refresh-marker')).resolves.toEqual({
      code: 0,
      msg: 'ok',
      data: { accessToken: 'new-access-marker', refreshToken: 'new-refresh-marker' },
    });
    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/admin-api/system/auth/refresh-token',
        method: 'POST',
        params: { refreshToken: 'old-refresh-marker' },
      }),
    );
  });

  it('loads system profile and permission info for reporting roles', async () => {
    const request = vi.fn().mockResolvedValue({
      code: 200,
      msg: 'ok',
      data: { id: 7, username: 'boss', nickname: 'Boss', roles: [{ code: 'super_admin' }] },
    });
    const UserApi = await importUserApiWithRequest(request);

    await expect(UserApi.getUserInfo()).resolves.toMatchObject({
      code: 0,
      msg: 'ok',
      data: expect.objectContaining({ userName: 'boss', username: 'boss' }),
    });
    expect(request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: '/admin-api/system/user/profile/get',
        method: 'GET',
        custom: expect.objectContaining({ auth: false }),
      }),
    );
  });

  it('rejects non-reporting system users before the sheep user store accepts them', async () => {
    const request = vi.fn().mockResolvedValue({
      code: 200,
      msg: 'ok',
      data: { username: 'operator', roles: ['common_user'] },
    });
    const UserApi = await importUserApiWithRequest(request);

    await expect(UserApi.getUserInfo()).resolves.toEqual({
      code: 403,
      msg: '当前账号没有区域指标采集权限',
      data: null,
    });
  });
});

describe('regional account login modal constraints', () => {
  it('uses the existing account login modal without alternate login entry points', () => {
    const accountLoginSource = fs.readFileSync(
      path.join(root, 'sheep/components/s-auth-modal/components/account-login.vue'),
      'utf8',
    );
    const authModalSource = fs.readFileSync(
      path.join(root, 'sheep/components/s-auth-modal/s-auth-modal.vue'),
      'utf8',
    );

    expect(accountLoginSource).toContain('name="userName"');
    expect(accountLoginSource).toContain('v-model="state.model.userName"');
    expect(accountLoginSource).toContain("await sheep.$store('user').loginWithTokens");
    expect(accountLoginSource).toContain('loginPassword');
    expect(accountLoginSource).toContain('请使用区域智能问数账号登录');
    expect(accountLoginSource).not.toContain('请使用区域指标采集平台账号登录');
    expect(accountLoginSource).not.toContain('请使用 Hami 领导端账号登录');
    expect(accountLoginSource).not.toContain("showAuthModal('smsLogin')");
    expect(accountLoginSource).not.toContain("showAuthModal('resetPassword')");
    expect(accountLoginSource).not.toContain("sheep.$store('user').setToken");
    expect(accountLoginSource).not.toContain('agreeStatus');
    expect(accountLoginSource).not.toContain('请选择是否同意协议');
    expect(authModalSource).not.toContain('<sms-login');
    expect(authModalSource).not.toContain('thirdLogin');
    expect(authModalSource).not.toContain('getPhoneNumber');
    expect(authModalSource).not.toContain('请选择是否同意以下协议');
    expect(authModalSource).not.toContain('我拒绝遵守');
  });

  it('renders the selected regional intelligence login and registration entry with scaffold components', () => {
    const accountLoginSource = fs.readFileSync(
      path.join(root, 'sheep/components/s-auth-modal/components/account-login.vue'),
      'utf8',
    );
    const authModalSource = fs.readFileSync(
      path.join(root, 'sheep/components/s-auth-modal/s-auth-modal.vue'),
      'utf8',
    );
    const authStyles = fs.readFileSync(
      path.join(root, 'sheep/components/s-auth-modal/index.scss'),
      'utf8',
    );

    expect(accountLoginSource).toContain('regional-auth-reference-hero');
    expect(accountLoginSource).toContain('/static/regional/login-reference-hero.png');
    expect(accountLoginSource).toContain('区域智能问数');
    expect(accountLoginSource).toContain('数据汇聚 · 智能研判');
    expect(accountLoginSource).toContain('服务区域决策');
    expect(accountLoginSource).not.toContain('regional-auth-hero-copy');
    expect(accountLoginSource).toContain('auth-tab auth-tab-active');
    expect(accountLoginSource).toContain('auth-tab-indicator');
    expect(accountLoginSource).toContain('申请注册账号');
    expect(accountLoginSource).toContain('showRegistrationNotice');
    expect(accountLoginSource).toContain('手机号验证并经所属单位审核');
    expect(accountLoginSource).not.toContain('<template v-slot:right>');

    expect(authModalSource).toContain('type="center"');
    expect(authModalSource).toContain(':showClose="authType !== \'accountLogin\'"');
    expect(authModalSource).toContain(':isMaskClick="authType !== \'accountLogin\'"');
    expect(authModalSource).toContain('backgroundColor="transparent"');

    expect(authStyles).toContain('max-width: 430px');
    expect(authStyles).toContain('min-height: 100vh');
    expect(authStyles).toContain('background: #003b78');
    expect(authStyles).toContain('.auth-tab-indicator');
    expect(authStyles).not.toContain('&::after');
    const loginButtonStyles = authStyles.match(/\.login-btn-start\s*\{[\s\S]*?\}/)?.[0] || '';
    expect(loginButtonStyles).not.toContain('var(--ui-BG-Main)');
  });
});

describe('system user store access', () => {
  it('clears token storage when system user info has no reporting role', async () => {
    const storage = new Map([
      ['token', 'operator-token'],
      ['refresh-token', 'operator-refresh'],
    ]);
    globalThis.uni = {
      getStorageSync: vi.fn((key) => storage.get(key)),
      setStorageSync: vi.fn((key, value) => storage.set(key, value)),
      removeStorageSync: vi.fn((key) => storage.delete(key)),
      getSystemInfoSync: vi.fn(() => ({ platform: 'ios' })),
    };

    vi.resetModules();
    vi.doMock('pinia-plugin-persist-uni', () => ({ default: () => {} }));
    vi.doMock('@/sheep/store/app.js', () => ({
      default: () => ({ platform: { bind_mobile: 0 } }),
    }));
    vi.doMock('@/sheep/api/member/user', () => ({
      default: {
        getUserInfo: vi.fn().mockResolvedValue({
          code: 403,
          msg: '当前账号没有区域指标采集权限',
          data: null,
        }),
      },
    }));
    vi.doMock('@/sheep/platform/share', () => ({ default: { getShareInfo: vi.fn() } }));
    vi.doMock('@/sheep/hooks/useModal', () => ({ showAuthModal: vi.fn() }));

    const { createPinia, setActivePinia } = await import('pinia');
    setActivePinia(createPinia());
    const useUserStore = (await import('@/sheep/store/user.js')).default;
    const userStore = useUserStore();

    await userStore.getInfo();

    expect(userStore.isLogin).toBe(false);
    expect(storage.has('token')).toBe(false);
    expect(storage.has('refresh-token')).toBe(false);
  });

  it('stores tokens only after system user info confirms a reporting role', async () => {
    const storage = new Map();
    let observedIsLoginDuringUserInfo = null;
    let userStore;
    globalThis.uni = {
      getStorageSync: vi.fn((key) => storage.get(key)),
      setStorageSync: vi.fn((key, value) => storage.set(key, value)),
      removeStorageSync: vi.fn((key) => storage.delete(key)),
      getSystemInfoSync: vi.fn(() => ({ platform: 'ios' })),
    };

    vi.resetModules();
    vi.doMock('pinia-plugin-persist-uni', () => ({ default: () => {} }));
    vi.doMock('@/sheep/store/app.js', () => ({
      default: () => ({ platform: { bind_mobile: 0 } }),
    }));
    vi.doMock('@/sheep/api/member/user', () => ({
      default: {
        getUserInfo: vi.fn().mockImplementation(() => {
          observedIsLoginDuringUserInfo = userStore.isLogin;
          return Promise.resolve({
            code: 0,
            msg: 'ok',
            data: { userName: 'boss', roles: ['super_admin'] },
          });
        }),
      },
    }));
    vi.doMock('@/sheep/platform/share', () => ({ default: { getShareInfo: vi.fn() } }));
    vi.doMock('@/sheep/hooks/useModal', () => ({ showAuthModal: vi.fn() }));

    const { createPinia, setActivePinia } = await import('pinia');
    setActivePinia(createPinia());
    const useUserStore = (await import('@/sheep/store/user.js')).default;
    userStore = useUserStore();

    await expect(
      userStore.loginWithTokens({
        accessToken: 'leader-token',
        refreshToken: 'leader-refresh',
      }),
    ).resolves.toBe(true);

    expect(observedIsLoginDuringUserInfo).toBe(false);
    expect(storage.get('token')).toBe('leader-token');
    expect(storage.get('refresh-token')).toBe('leader-refresh');
    expect(userStore.isLogin).toBe(true);
  });

  it('clears token storage and keeps login visible when user info returns false', async () => {
    const storage = new Map();
    const showAuthModal = vi.fn();
    globalThis.uni = {
      getStorageSync: vi.fn((key) => storage.get(key)),
      setStorageSync: vi.fn((key, value) => storage.set(key, value)),
      removeStorageSync: vi.fn((key) => storage.delete(key)),
      getSystemInfoSync: vi.fn(() => ({ platform: 'ios' })),
    };

    vi.resetModules();
    vi.doMock('pinia-plugin-persist-uni', () => ({ default: () => {} }));
    vi.doMock('@/sheep/store/app.js', () => ({
      default: () => ({ platform: { bind_mobile: 0 } }),
    }));
    vi.doMock('@/sheep/api/member/user', () => ({
      default: {
        getUserInfo: vi.fn().mockResolvedValue(false),
      },
    }));
    vi.doMock('@/sheep/platform/share', () => ({ default: { getShareInfo: vi.fn() } }));
    vi.doMock('@/sheep/hooks/useModal', () => ({ showAuthModal }));

    const { createPinia, setActivePinia } = await import('pinia');
    setActivePinia(createPinia());
    const useUserStore = (await import('@/sheep/store/user.js')).default;
    const userStore = useUserStore();

    await expect(
      userStore.loginWithTokens({
        accessToken: 'leader-token',
        refreshToken: 'leader-refresh',
      }),
    ).resolves.toBe(false);

    expect(userStore.isLogin).toBe(false);
    expect(storage.has('token')).toBe(false);
    expect(storage.has('refresh-token')).toBe(false);
    expect(showAuthModal).toHaveBeenCalled();
  });

  it('clears token storage and keeps login visible when user info throws', async () => {
    const storage = new Map();
    const showAuthModal = vi.fn();
    globalThis.uni = {
      getStorageSync: vi.fn((key) => storage.get(key)),
      setStorageSync: vi.fn((key, value) => storage.set(key, value)),
      removeStorageSync: vi.fn((key) => storage.delete(key)),
      getSystemInfoSync: vi.fn(() => ({ platform: 'ios' })),
    };

    vi.resetModules();
    vi.doMock('pinia-plugin-persist-uni', () => ({ default: () => {} }));
    vi.doMock('@/sheep/store/app.js', () => ({
      default: () => ({ platform: { bind_mobile: 0 } }),
    }));
    vi.doMock('@/sheep/api/member/user', () => ({
      default: {
        getUserInfo: vi.fn().mockRejectedValue(new Error('network failed')),
      },
    }));
    vi.doMock('@/sheep/platform/share', () => ({ default: { getShareInfo: vi.fn() } }));
    vi.doMock('@/sheep/hooks/useModal', () => ({ showAuthModal }));

    const { createPinia, setActivePinia } = await import('pinia');
    setActivePinia(createPinia());
    const useUserStore = (await import('@/sheep/store/user.js')).default;
    const userStore = useUserStore();

    await expect(
      userStore.loginWithTokens({
        accessToken: 'leader-token',
        refreshToken: 'leader-refresh',
      }),
    ).resolves.toBe(false);

    expect(userStore.isLogin).toBe(false);
    expect(storage.has('token')).toBe(false);
    expect(storage.has('refresh-token')).toBe(false);
    expect(showAuthModal).toHaveBeenCalled();
  });
});

describe('retired regional session surface', () => {
  it('does not keep the old regional-token API client or session modules', () => {
    expect(fs.existsSync(path.join(root, 'region/api/client.js'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'region/api/client.spec.js'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'region/shared/session.js'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'region/shared/session.spec.js'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'sheep/api/member/hami-auth-adapter.js'))).toBe(false);
  });
});
