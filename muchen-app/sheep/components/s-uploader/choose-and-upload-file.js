'use strict';
import FileApi from '@/sheep/api/infra/file';
import $store from '@/sheep/store';

const ERR_MSG_OK = 'chooseAndUploadFile:ok';
const ERR_MSG_FAIL = 'chooseAndUploadFile:fail';

function chooseImage(opts) {
  const {
    count,
    sizeType = ['original', 'compressed'],
    sourceType = ['album', 'camera'],
    extension,
  } = opts;
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count,
      sizeType,
      sourceType,
      extension,
      success(res) {
        resolve(normalizeChooseAndUploadFileRes(res, 'image'));
      },
      fail(res) {
        reject({
          errMsg: res.errMsg.replace('chooseImage:fail', ERR_MSG_FAIL),
        });
      },
    });
  });
}

function chooseVideo(opts) {
  const { camera, compressed, maxDuration, sourceType = ['album', 'camera'], extension } = opts;
  return new Promise((resolve, reject) => {
    uni.chooseVideo({
      camera,
      compressed,
      maxDuration,
      sourceType,
      extension,
      success(res) {
        const { tempFilePath, duration, size, height, width } = res;
        resolve(
          normalizeChooseAndUploadFileRes(
            {
              errMsg: 'chooseVideo:ok',
              tempFilePaths: [tempFilePath],
              tempFiles: [
                {
                  name: (res.tempFile && res.tempFile.name) || '',
                  path: tempFilePath,
                  size,
                  type: (res.tempFile && res.tempFile.type) || '',
                  width,
                  height,
                  duration,
                  fileType: 'video',
                  cloudPath: '',
                },
              ],
            },
            'video',
          ),
        );
      },
      fail(res) {
        reject({
          errMsg: res.errMsg.replace('chooseVideo:fail', ERR_MSG_FAIL),
        });
      },
    });
  });
}

function chooseAll(opts) {
  const { count, extension } = opts;
  return new Promise((resolve, reject) => {
    let chooseFile = uni.chooseFile;
    if (typeof wx !== 'undefined' && typeof wx.chooseMessageFile === 'function') {
      chooseFile = wx.chooseMessageFile;
    }
    if (typeof chooseFile !== 'function') {
      return reject({
        errMsg: ERR_MSG_FAIL + ' 请指定 type 类型，该平台仅支持选择 image 或 video。',
      });
    }
    chooseFile({
      type: 'all',
      count,
      extension,
      success(res) {
        resolve(normalizeChooseAndUploadFileRes(res));
      },
      fail(res) {
        reject({
          errMsg: res.errMsg.replace('chooseFile:fail', ERR_MSG_FAIL),
        });
      },
    });
  });
}

function normalizeChooseAndUploadFileRes(res, fileType) {
  res.tempFiles.forEach((item, index) => {
    if (!item.name) {
      item.name = item.path.substring(item.path.lastIndexOf('/') + 1);
    }
    if (fileType) {
      item.fileType = fileType;
    }
    item.cloudPath = Date.now() + '_' + index + item.name.substring(item.name.lastIndexOf('.'));
  });
  if (!res.tempFilePaths) {
    res.tempFilePaths = res.tempFiles.map((file) => file.path);
  }
  return res;
}

async function readFile(uniFile) {
  // 微信小程序
  if (uni.getFileSystemManager) {
    const fs = uni.getFileSystemManager();
    return fs.readFileSync(uniFile.path);
  }
  // H5 等
  return uniFile.arrayBuffer();
}

async function uploadDirect(file, directory) {
  const session = $store('user').session;
  const result = await FileApi.getFilePresignedUrl(file.name, directory);
  if (result?.code !== 0 || !result.data?.uploadUrl) throw new Error('获取上传地址失败');
  const { uploadUrl, configId, path, url } = result.data;
  const response = await uni.request({
    url: uploadUrl,
    method: 'PUT',
    header: { 'Content-Type': file.type || 'application/octet-stream' },
    data: await readFile(file),
  });
  if (!(response.statusCode >= 200 && response.statusCode < 300)) throw new Error('文件上传失败');
  if (session !== $store('user').session) throw new Error('登录状态已变更');
  const saved = await FileApi.createFile({
    configId, path, url, name: file.name, type: file.type || file.fileType, size: file.size,
  });
  if (saved?.code !== 0 || !url) throw new Error(saved?.msg || '文件记录保存失败');
  return url;
}

// 初次上传和单项重试走同一条链路。某个文件失败不影响其余文件。
function uploadSelected(files, directory) {
  return Promise.all(files.map(async (file) => {
    try {
      const url = import.meta.env.MUCHEN_UPLOAD_TYPE === 'client'
        ? await uploadDirect(file, directory)
        : (await FileApi.uploadFile(file.path, directory)).data;
      return { uuid: file.uuid, name: file.name, path: file.path, url };
    } catch (error) {
      return { uuid: file.uuid, path: file.path, errMsg: error.message || '上传失败' };
    }
  }));
}

function uploadFilesFromPath(path, directory = '') {
  // 目的：用于微信小程序，选择图片时，只有 path
  return uploadFiles(
    Promise.resolve({
      tempFiles: [
        {
          path,
          type: 'image/jpeg',
          name: path.includes('/') ? path.substring(path.lastIndexOf('/') + 1) : path,
        },
      ],
    }),
    {
      directory,
    },
  );
}

async function uploadFiles(choosePromise, { onChooseFile, directory }) {
  // 获取选择的文件
  const res = await choosePromise;
  // 处理文件选择回调
  let files = res.tempFiles || [];
  if (onChooseFile) {
    const customChooseRes = onChooseFile(res);
    if (typeof customChooseRes !== 'undefined') {
      files = await Promise.resolve(customChooseRes);
      if (typeof files === 'undefined') {
        files = res.tempFiles || []; // Fallback
      }
    }
  }

  return uploadSelected(files, directory);
}

function chooseAndUploadFile(
  opts = {
    type: 'all',
    directory: undefined,
  },
) {
  if (opts.type === 'image') {
    return uploadFiles(chooseImage(opts), opts);
  } else if (opts.type === 'video') {
    return uploadFiles(chooseVideo(opts), opts);
  }
  return uploadFiles(chooseAll(opts), opts);
}

export { chooseAndUploadFile, uploadSelected, uploadFilesFromPath };
