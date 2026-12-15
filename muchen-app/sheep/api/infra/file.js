import request from '@/sheep/request';

// luch-request 的 UPLOAD 也会检查 HTTP 状态、解析 JSON、刷新令牌并校验当前会话。
export async function uploadMultipart(url, filePath, formData = {}) {
  const result = await request({
    url,
    method: 'UPLOAD',
    name: 'file',
    filePath,
    formData,
    timeout: 30000,
    custom: { showError: false, showLoading: false },
  });
  if (result?.code !== 0 || !result.data) throw new Error(result?.msg || '上传失败，请重试');
  return result;
}

const FileApi = {
  uploadFile: (file, directory = '') => uploadMultipart('/infra/file/upload', file, { directory }),

  // 获取文件预签名地址
  getFilePresignedUrl: (name, directory) => {
    return request({
      url: '/infra/file/presigned-url',
      method: 'GET',
      params: {
        name,
        directory,
      },
    });
  },

  // 创建文件
  createFile: (data) => {
    return request({
      url: '/infra/file/create', // 请求的 URL
      method: 'POST', // 请求方法
      data: data, // 要发送的数据
    });
  },
};

export default FileApi;
