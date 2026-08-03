import request, { getAccessToken } from '@/sheep/request';
import { regionApiBaseUrl, tenantId } from '@/sheep/config';

const get = (url, params, custom = {}) =>
  request({ url, method: 'GET', params, custom: { auth: true, ...custom } });

const post = (url, data, custom = {}) =>
  request({ url, method: 'POST', data, custom: { auth: true, ...custom } });

const remove = (url, params, custom = {}) =>
  request({ url, method: 'DELETE', params, custom: { auth: true, ...custom } });

const uploadResponse = (uploadFileRes) => {
  let response;
  try {
    response = JSON.parse(uploadFileRes?.data || '{}');
  } catch (error) {
    throw Object.assign(new Error('附件上传响应格式错误'), { code: 502, cause: error });
  }
  if (response.code !== 0 && response.code !== 200) {
    throw Object.assign(new Error(response.msg || '附件上传失败'), response);
  }
  return response;
};

const uploadFile = (taskId, filePath) =>
  new Promise((resolve, reject) => {
    if (!regionApiBaseUrl) {
      reject(new Error('区域指标接口地址未配置'));
      return;
    }
    if (!/^\d+$/.test(String(taskId ?? '').trim())) {
      reject(new Error('任务编号无效'));
      return;
    }
    if (!filePath) {
      reject(new Error('请选择要上传的附件'));
      return;
    }
    uni.uploadFile({
      url: `${regionApiBaseUrl}/admin-api/eco/mobile/report/attachment/upload`,
      filePath,
      name: 'file',
      formData: { taskId: String(taskId) },
      header: {
        Accept: '*/*',
        'tenant-id': tenantId,
        Authorization: `Bearer ${getAccessToken() || ''}`,
      },
      success: (response) => {
        try {
          resolve(uploadResponse(response));
        } catch (error) {
          reject(error);
        }
      },
      fail: (error) => reject(Object.assign(new Error('附件上传失败，请稍后重试'), error)),
    });
  });

const ReportApi = {
  getMyTaskPage: (params, custom) =>
    get('/admin-api/eco/mobile/report/my-task-page', { ...params }, custom),
  getTask: (taskId, custom) => get('/admin-api/eco/mobile/report/get', { taskId }, custom),
  save: (data, custom) => post('/admin-api/eco/mobile/report/save', data, custom),
  submit: (data, custom) => post('/admin-api/eco/mobile/report/submit', data, custom),
  uploadAttachmentFile: (taskId, filePath) => uploadFile(taskId, filePath),
  listAttachments: (taskId, custom) =>
    get('/admin-api/eco/mobile/report/attachment/list', { taskId }, custom),
  deleteAttachment: (id, custom) =>
    remove('/admin-api/eco/mobile/report/attachment/delete', { id }, custom),
};

export default ReportApi;
