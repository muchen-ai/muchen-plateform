import { describe, expect, it } from 'vitest';

import {
  isReportingUser,
  normalizeSystemLoginResponse,
  normalizeSystemUserInfoResponse,
} from './system-auth-adapter.js';

describe('system user authentication adapter', () => {
  it('normalizes the standard system login response', () => {
    expect(
      normalizeSystemLoginResponse({
        code: 0,
        msg: '登录成功',
        data: {
          userId: 7,
          accessToken: 'access-marker',
          refreshToken: 'refresh-marker',
        },
      }),
    ).toEqual({
      code: 0,
      msg: '登录成功',
      data: {
        userId: 7,
        accessToken: 'access-marker',
        refreshToken: 'refresh-marker',
      },
    });
  });

  it('accepts the legacy success envelope while keeping the system token fields', () => {
    expect(
      normalizeSystemLoginResponse({
        code: 200,
        data: { accessToken: 'access-marker', refreshToken: 'refresh-marker' },
      }),
    ).toMatchObject({ code: 0, data: { accessToken: 'access-marker' } });
  });

  it('allows only system administrators and reporting users', () => {
    expect(isReportingUser({ roles: [{ code: 'super_admin' }] })).toBe(true);
    expect(isReportingUser({ roles: [{ roleCode: 'reporter' }] })).toBe(true);
    expect(isReportingUser({ roles: [{ code: 'user' }] })).toBe(false);
  });

  it('normalizes profile fields used by the existing sheep user store', () => {
    expect(
      normalizeSystemUserInfoResponse({
        code: 0,
        data: {
          id: 7,
          username: 'reporter01',
          nickname: '填报员',
          mobile: '13800000000',
          avatar: '/avatar.png',
          dept: { id: 9, name: '统计局' },
          roles: [{ code: 'reporter', name: '填报员' }],
        },
      }),
    ).toEqual({
      code: 0,
      msg: '',
      data: expect.objectContaining({
        id: 7,
        userName: 'reporter01',
        username: 'reporter01',
        nickname: '填报员',
        deptId: 9,
        deptName: '统计局',
        roles: [{ code: 'reporter', name: '填报员' }],
      }),
    });
  });

  it('returns a permission response instead of leaking a non-reporting profile', () => {
    expect(
      normalizeSystemUserInfoResponse({
        code: 0,
        data: { username: 'ordinary', roles: [{ code: 'common_user' }] },
      }),
    ).toEqual({ code: 403, msg: '当前账号没有区域指标采集权限', data: null });
  });
});
