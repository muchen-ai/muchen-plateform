import request from '@/sheep/request';

const get = (url, params, custom = {}) =>
  request({
    url,
    method: 'GET',
    params,
    custom: { auth: true, ...custom },
  });

const resourcePath = (resource, id) => `/mobile/${resource}/${encodeURIComponent(String(id))}`;

const MobileApi = {
  getOverview: (periodValue) =>
    get('/mobile/overview', { periodValue }, { showError: false }),
  getIndicators: (params, custom) => get('/mobile/indicators', { ...params }, custom),
  getIndicator: (code, periodValue, custom) =>
    get(resourcePath('indicators', code), { periodValue }, custom),
  getAlerts: (params) => get('/mobile/alerts', { ...params }),
  getAlert: (id, periodValue) => get(resourcePath('alerts', id), { periodValue }),
  getDepartments: (periodValue) => get('/mobile/departments', { periodValue }),
  getDepartment: (id, periodValue) => get(resourcePath('departments', id), { periodValue }),
  getBrief: (periodValue) => get('/mobile/brief', { periodValue }),
};

export default MobileApi;
