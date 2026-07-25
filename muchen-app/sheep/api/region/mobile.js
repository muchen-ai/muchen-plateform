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
  getAlerts: (params, custom) => get('/mobile/alerts', { ...params }, custom),
  getAlert: (id, periodValue, custom) =>
    get(resourcePath('alerts', id), { periodValue }, custom),
  getDepartments: (periodValue, custom) => get('/mobile/departments', { periodValue }, custom),
  getDepartment: (id, periodValue, custom) =>
    get(resourcePath('departments', id), { periodValue }, custom),
  getBrief: (periodValue, custom) => get('/mobile/brief', { periodValue }, custom),
};

export default MobileApi;
