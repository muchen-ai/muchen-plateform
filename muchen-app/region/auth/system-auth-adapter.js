const SUCCESS_CODES = new Set([0, 200]);
const REPORTING_ROLES = new Set(['super_admin', 'reporter']);
const ACCESS_DENIED_MESSAGE = '当前账号没有区域指标采集权限';

function normalizeCode(code) {
  return code === 200 ? 0 : code;
}

function roleCode(role) {
  if (typeof role === 'string') return role;
  return role?.code || role?.roleCode || '';
}

function normalizeRoles(profile, permissionInfo) {
  const permissionRoles = permissionInfo?.data?.roles;
  const profileRoles = profile?.roles;
  const roles = Array.isArray(permissionRoles) ? permissionRoles : profileRoles;
  if (!Array.isArray(roles)) return [];
  return roles
    .map((role) => {
      const code = roleCode(role);
      return typeof role === 'object' ? { ...role, code } : { code };
    })
    .filter((role) => role.code);
}

export function isReportingUser(user, permissionInfo) {
  return normalizeRoles(user, permissionInfo).some((role) => REPORTING_ROLES.has(role.code));
}

export function normalizeSystemLoginResponse(response) {
  const data = response?.data || {};
  const normalizedData = {
    accessToken: data.accessToken || data.token || '',
    refreshToken: data.refreshToken || data.refresh_token || '',
  };
  if (data.userId !== undefined && data.userId !== null) {
    normalizedData.userId = data.userId;
  }
  return {
    code: normalizeCode(response?.code),
    msg: response?.msg || '',
    data: normalizedData,
  };
}

export function normalizeSystemUserInfoResponse(response, permissionResponse = null) {
  const code = normalizeCode(response?.code);
  if (!SUCCESS_CODES.has(response?.code)) {
    return {
      code,
      msg: response?.msg || '获取用户信息失败',
      data: null,
    };
  }

  const profile = response?.data || {};
  const permissionUser = permissionResponse?.data?.user || {};
  const roles = normalizeRoles(profile, permissionResponse);
  if (!isReportingUser(profile, permissionResponse)) {
    return { code: 403, msg: ACCESS_DENIED_MESSAGE, data: null };
  }

  const dept = profile.dept || {};
  const userName = profile.username || permissionUser.username || profile.userName || '';
  return {
    code: 0,
    msg: response?.msg || '',
    data: {
      ...profile,
      ...permissionUser,
      id: profile.id ?? permissionUser.id ?? null,
      userName,
      username: userName,
      nickname: profile.nickname || permissionUser.nickname || userName,
      deptId: profile.deptId ?? dept.id ?? permissionUser.deptId ?? null,
      deptName: profile.deptName || dept.name || '',
      roles,
    },
  };
}

export { ACCESS_DENIED_MESSAGE, REPORTING_ROLES };
