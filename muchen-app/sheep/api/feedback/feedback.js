import request from '@/sheep/request';
import { uploadMultipart } from '@/sheep/api/infra/file';

const custom = { auth: true, showLoading: false, showError: false };

export default {
  page(pageNo, status) {
    const params = { pageNo, pageSize: 10 };
    if (status !== null) params.status = status;
    return request({ url: '/feedback/page', params, custom });
  },
  detail(id) {
    return request({ url: '/feedback/get', params: { id }, custom });
  },
  create(data) {
    return request({ url: '/feedback/create', method: 'POST', data, custom });
  },
  async upload(path) {
    const result = await uploadMultipart('/feedback/upload', path);
    if (!Number.isSafeInteger(result.data) || result.data <= 0) throw new Error('上传失败，请重试');
    return result.data;
  },
  attachment(id) {
    return request({ url: '/feedback/attachment', method: 'DOWNLOAD', params: { id }, custom });
  },
};
