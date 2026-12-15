import { getWxEnvVersion } from '@/sheep/helper/env';

export const version = '2026.04';

// 开发环境配置
export let baseUrl;
if (process.env.NODE_ENV === 'development') {
  baseUrl = import.meta.env.MUCHEN_DEV_BASE_URL;
} else {
  // 非本地 dev 模式开发环境，判断是体验版还是正式版
  const wxEnvVersion = getWxEnvVersion();

  if (wxEnvVersion === 'trial') {
    // 体验版使用体验版服务器地址
    baseUrl = import.meta.env.MUCHEN_TRIAL_BASE_URL || import.meta.env.MUCHEN_BASE_URL;
    console.log('当前运行环境：体验版');
  } else if (wxEnvVersion === 'release') {
    // 正式版使用生产服务器地址
    baseUrl = import.meta.env.MUCHEN_BASE_URL;
    console.log('当前运行环境：正式版');
  } else {
    // 其他平台或获取失败，使用默认地址
    baseUrl = import.meta.env.MUCHEN_BASE_URL;
  }
}
if (typeof baseUrl === 'undefined') {
  console.error('请检查.env配置文件是否存在');
} else {
  console.log(`[muchen-app ${version}]`);
}

export const apiPath = import.meta.env.MUCHEN_API_PATH;
export const staticUrl = import.meta.env.MUCHEN_STATIC_URL;
export const tenantId = import.meta.env.MUCHEN_TENANT_ID;
export const websocketPath = import.meta.env.MUCHEN_WEBSOCKET_PATH;
export const h5Url = import.meta.env.MUCHEN_H5_URL;
export const feedbackEnabled = import.meta.env.MUCHEN_FEEDBACK_ENABLED !== 'false';

// 历史项目可保留离线文案，优先使用后台发布的协议。
export const loginAgreements = { 用户协议: '', 隐私协议: '' };

export default {
  baseUrl,
  apiPath,
  staticUrl,
  tenantId,
  websocketPath,
  h5Url,
};
