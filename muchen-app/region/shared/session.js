const TOKEN_KEY = 'regional-token';
const REFRESH_TOKEN_KEY = 'regional-refresh-token';
const USER_KEY = 'regional-user';
const LEADERSHIP_ROLES = new Set(['super', 'superAdmin']);

export function isLeadershipUser(user) {
  const roles = Array.isArray(user?.roles) ? user.roles : [];
  return roles.some((role) => {
    const code = typeof role === 'string' ? role : role?.roleCode || role?.code;
    return LEADERSHIP_ROLES.has(code);
  });
}

export const regionalSession = {
  token: () => uni.getStorageSync(TOKEN_KEY),
  user: () => uni.getStorageSync(USER_KEY) || null,
  isAuthenticated: () => Boolean(uni.getStorageSync(TOKEN_KEY)),
  hasLeadershipAccess: () => isLeadershipUser(uni.getStorageSync(USER_KEY)),
  ensureLeadershipAccess() {
    if (this.isAuthenticated() && this.hasLeadershipAccess()) return true;
    this.clear();
    uni.reLaunch({ url: '/pages/region/login' });
    return false;
  },
  save(tokens, user) {
    uni.setStorageSync(TOKEN_KEY, tokens.token);
    uni.setStorageSync(REFRESH_TOKEN_KEY, tokens.refreshToken || '');
    uni.setStorageSync(USER_KEY, user);
  },
  clear() {
    uni.removeStorageSync(TOKEN_KEY);
    uni.removeStorageSync(REFRESH_TOKEN_KEY);
    uni.removeStorageSync(USER_KEY);
  },
};
