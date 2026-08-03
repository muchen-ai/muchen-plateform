import request from '@/sheep/request';

const get = (url, params, custom = {}) =>
  request({
    url,
    method: 'GET',
    params,
    custom: { auth: true, ...custom },
  });

const MobileApi = {
  getOverview: (periodValue) =>
    get('/admin-api/eco/mobile/overview', { periodValue }, { showError: false }),
  getIndicators: (params, custom) =>
    get('/admin-api/eco/mobile/indicator/page', { ...params }, custom),
  getIndicator: (code, periodValue, custom) =>
    get('/admin-api/eco/mobile/indicator/get', { code, periodValue }, custom),
  getAlerts: (params, custom) =>
    get('/admin-api/eco/mobile/alert/page', { ...params }, custom),
  getAlert: (id, periodValue, custom) =>
    get('/admin-api/eco/mobile/alert/get', { id, periodValue }, custom),
  getDepartments: (periodValue, custom) =>
    get('/admin-api/eco/mobile/department/list', { periodValue }, custom),
  getDepartment: (id, periodValue, custom) =>
    get('/admin-api/eco/mobile/department/get', { id, periodValue }, custom),
  getBrief: (periodValue, custom) =>
    get('/admin-api/eco/mobile/brief', { periodValue }, custom),
};

export default MobileApi;
