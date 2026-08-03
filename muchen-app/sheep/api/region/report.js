import request from '@/sheep/request';

const get = (url, params, custom = {}) =>
  request({ url, method: 'GET', params, custom: { auth: true, ...custom } });

const post = (url, data, custom = {}) =>
  request({ url, method: 'POST', data, custom: { auth: true, ...custom } });

const remove = (url, params, custom = {}) =>
  request({ url, method: 'DELETE', params, custom: { auth: true, ...custom } });

const ReportApi = {
  getMyTaskPage: (params, custom) =>
    get('/admin-api/eco/mobile/report/my-task-page', { ...params }, custom),
  getTask: (taskId, custom) =>
    get('/admin-api/eco/mobile/report/get', { taskId }, custom),
  save: (data, custom) => post('/admin-api/eco/mobile/report/save', data, custom),
  submit: (data, custom) => post('/admin-api/eco/mobile/report/submit', data, custom),
  uploadAttachment: (data, custom) =>
    post('/admin-api/eco/mobile/report/attachment/upload', data, custom),
  listAttachments: (taskId, custom) =>
    get('/admin-api/eco/mobile/report/attachment/list', { taskId }, custom),
  deleteAttachment: (id, custom) =>
    remove('/admin-api/eco/mobile/report/attachment/delete', { id }, custom),
};

export default ReportApi;
