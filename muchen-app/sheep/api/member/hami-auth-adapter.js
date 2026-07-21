const HAMI_SUCCESS_CODE = 200;
const LEADERSHIP_ROLES = new Set(['super', 'superAdmin']);
const LEADERSHIP_DENIED = '当前账号没有领导端访问权限';

function normalizeCode(response) {
  return response?.code === HAMI_SUCCESS_CODE ? 0 : response?.code;
}

export function normalizeHamiLoginResponse(response) {
  const data = response?.data || {};
  return {
    code: normalizeCode(response),
    msg: response?.msg || '',
    data: {
      accessToken: data.accessToken || data.token || '',
      refreshToken: data.refreshToken || data.refresh_token || '',
    },
  };
}

export function isHamiLeadershipUser(user) {
  const roles = Array.isArray(user?.roles) ? user.roles : [];
  return roles.some((role) => {
    const code = typeof role === 'string' ? role : role?.roleCode || role?.code;
    return LEADERSHIP_ROLES.has(code);
  });
}

export function normalizeHamiUserInfoResponse(response) {
  if (response?.code !== HAMI_SUCCESS_CODE) {
    return {
      code: response?.code,
      msg: response?.msg || '获取用户信息失败',
      data: null,
    };
  }

  if (!isHamiLeadershipUser(response.data)) {
    return {
      code: 403,
      msg: LEADERSHIP_DENIED,
      data: null,
    };
  }

  return {
    code: 0,
    msg: response?.msg || '',
    data: response.data,
  };
}
