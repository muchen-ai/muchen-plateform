function toQuery(params = {}) {
  return Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
}

function createUniRequest(options) {
  return new Promise((resolve, reject) => {
    uni.request({
      ...options,
      success: (response) => resolve(response.data),
      fail: reject,
    });
  });
}

export function createRegionalApi({ baseUrl, request, getToken, clearSession }) {
  async function send(path, method, params, data) {
    const query = toQuery(params);
    const response = await request({
      url: `${baseUrl}${path}${query ? `?${query}` : ''}`,
      method,
      header: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
      ...(data ? { data } : {}),
    });
    if ((response?.code === 401 || response?.code === 403) && path !== '/auth/login') {
      clearSession();
      throw new Error(response.msg || '当前账号没有领导端访问权限');
    }
    if (!response || response.code !== 200) throw new Error(response?.msg || '数据加载失败');
    return response.data;
  }

  const get = (path, params) => send(path, 'GET', params);
  const post = (path, data) => send(path, 'POST', undefined, data);

  return {
    login: (credentials) => post('/auth/login', credentials),
    getUserInfo: () => get('/auth/getUserInfo'),
    getOverview: (periodValue) => get('/mobile/overview', { periodValue }),
    getIndicators: (params) => get('/mobile/indicators', params),
    getIndicator: (code, periodValue) => get(`/mobile/indicators/${encodeURIComponent(code)}`, { periodValue }),
    getAlerts: (params) => get('/mobile/alerts', params),
    getAlert: (id, periodValue) => get(`/mobile/alerts/${encodeURIComponent(id)}`, { periodValue }),
    getDepartments: (periodValue) => get('/mobile/departments', { periodValue }),
    getDepartment: (id, periodValue) => get(`/mobile/departments/${encodeURIComponent(id)}`, { periodValue }),
    getBrief: (periodValue) => get('/mobile/brief', { periodValue }),
  };
}

const storage = {
  getToken: () => uni.getStorageSync('regional-token'),
  clearSession: () => {
    uni.removeStorageSync('regional-token');
    uni.removeStorageSync('regional-refresh-token');
    uni.removeStorageSync('regional-user');
    uni.reLaunch({ url: '/pages/region/login' });
  },
};

const configuredBaseUrl = import.meta.env.MUCHEN_REGION_API_BASE_URL || '';

export const regionalApi = createRegionalApi({
  baseUrl: configuredBaseUrl.replace(/\/$/, ''),
  request: createUniRequest,
  ...storage,
});
