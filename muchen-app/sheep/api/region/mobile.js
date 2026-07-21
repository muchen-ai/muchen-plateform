import request from '@/sheep/request';

const get = (url, params) =>
  request({
    url,
    method: 'GET',
    params,
    custom: { auth: true },
  });

const resourcePath = (resource, id) => `/mobile/${resource}/${encodeURIComponent(String(id))}`;

const MobileApi = {
  getOverview: (periodValue) => get('/mobile/overview', { periodValue }),
  getIndicators: (params) => get('/mobile/indicators', { ...params }),
  getIndicator: (code, periodValue) => get(resourcePath('indicators', code), { periodValue }),
  getAlerts: (params) => get('/mobile/alerts', { ...params }),
  getAlert: (id, periodValue) => get(resourcePath('alerts', id), { periodValue }),
  getDepartments: (periodValue) => get('/mobile/departments', { periodValue }),
  getDepartment: (id, periodValue) => get(resourcePath('departments', id), { periodValue }),
  getBrief: (periodValue) => get('/mobile/brief', { periodValue }),
};

export default MobileApi;
