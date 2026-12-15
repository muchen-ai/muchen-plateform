/**
 * Muchen-request
 * @description api模块管理，loading配置，请求拦截，错误处理
 */

import Request from 'luch-request';
import { apiPath, baseUrl, tenantId } from '@/sheep/config';
import { getTerminal } from '@/sheep/helper/const';
import { reportIssue } from '@/sheep/helper/diagnostics';

const options = {
  // 显示操作成功消息 默认不显示
  showSuccess: false,
  // 成功提醒 默认使用后端返回值
  successMsg: '',
  // 显示失败消息 默认显示
  showError: true,
  // 失败提醒 默认使用后端返回信息
  errorMsg: '',
  // 显示请求时loading模态框 默认显示
  showLoading: true,
  // loading提醒文字
  loadingMsg: '加载中',
  // 需要授权才能请求 默认放开
  auth: false,
  // 是否传递 token
  isToken: true,
};

// Loading全局实例
let LoadingInstance = {
  target: null,
  count: 0,
};

/**
 * 关闭loading
 */
function closeLoading() {
  if (LoadingInstance.count > 0) LoadingInstance.count--;
  if (LoadingInstance.count === 0) uni.hideLoading();
}

// 应用启动时传入会员上下文，避免请求模块反向导入所有 store 和 API。
// 独立使用 request 时，仍可读本地令牌并发起普通请求。
let runtime = {};
let client;
export function setupRequest(context) {
  runtime = context;
}

function createClient() {
  const http = new Request({
    baseURL: baseUrl + apiPath,
    timeout: 8000,
    method: 'GET',
    header: {
      Accept: 'text/json',
      'Content-Type': 'application/json;charset=UTF-8',
    },
    // #ifdef H5
    // 跨域请求时是否携带凭证（cookies）仅H5支持（HBuilderX 2.6.15+）
    withCredentials: false,
    // #endif
    custom: options,
  });
  http.interceptors.request.use(beforeRequest);
  http.interceptors.response.use(onResponse, onRequestError);
  return http;
}

function beforeRequest(config) {
  if (!isActive(config)) return Promise.reject();
  // 自定义处理【auth 授权】：必须登录的接口，则跳出 AuthModal 登录弹窗
  if (config.custom.auth && !(runtime.user?.isLogin ?? getAccessToken())) {
    runtime.showAuthModal?.();
    return Promise.reject();
  }

  // 自定义处理【loading 加载中】：如果需要显示 loading，则显示 loading
  if (config.custom.showLoading) {
    LoadingInstance.count++;
    LoadingInstance.count === 1 &&
      uni.showLoading({
        title: config.custom.loadingMsg,
        mask: true,
        fail: () => {
          uni.hideLoading();
        },
      });
  }

  // 增加 token 令牌、terminal 终端、tenant 租户的请求头
  const token = config.custom.isToken ? getAccessToken() : undefined;
  if (token) {
    config.header['Authorization'] = token;
  }
  if (runtime.platform) config.header.platform = runtime.platform;
  config.header['terminal'] = getTerminal();

  config.header['Accept'] = '*/*';
  config.header['tenant-id'] = getTenantId();
  return config;
}

function onResponse(response) {
  response.config.custom.showLoading && closeLoading();
  // 已取消或切换登录方式的响应不能写入另一个会话的令牌。
  if (!isActive(response.config)) return false;
  if (response.config.method === 'DOWNLOAD') return response.tempFilePath || false;
  // 约定：如果是 /auth/ 下的 URL 地址，并且返回了 accessToken 说明是登录相关的接口，则自动设置登陆令牌
  if (response.data?.code === 0 && response.config.custom.isToken &&
      response.config.url.startsWith('/member/auth/') && response.data.data?.accessToken) {
    runtime.user?.setToken(response.data.data.accessToken, response.data.data.refreshToken);
  }

  // 自定义处理【error 错误提示】：如果需要显示错误提示，则显示错误提示
  if (response.data?.code !== 0) {
    reportIssue('business', response);
    // 特殊：如果 401 错误码，则跳转到登录页 or 刷新令牌
    if (response.data?.code === 401 && canRenew(response.config)) {
      return retryUnauthorized(response.config);
    }
    if (response.config.custom.showError) {
      // 错误提示
      uni.showToast({
        title: response.data?.msg || '服务器开小差啦,请稍后再试~',
        icon: 'none',
        mask: true,
      });
    }
  }

  // 自定义处理【showSuccess 成功提示】：如果需要显示成功提示，则显示成功提示
  if (
    response.config.custom.showSuccess &&
    response.config.custom.successMsg !== '' &&
    response.data?.code === 0
  ) {
    uni.showToast({
      title: response.config.custom.successMsg,
      icon: 'none',
    });
  }

  // 返回结果：包括 code + data + msg
  return Promise.resolve(response.data);
}

function onRequestError(error) {
  if (!error?.config) return false;
  error.config.custom.showLoading && closeLoading();
  if (!isActive(error.config)) return false;
  reportIssue('network', error);
  if (error.statusCode === 401 && canRenew(error.config)) return retryUnauthorized(error.config);
  let errorMessage = '网络请求出错';
  switch (error.statusCode) {
    case 400:
      errorMessage = '请求错误';
      break;
    case 401:
      errorMessage = '登录验证失败，请重试';
      break;
    case 403:
      errorMessage = '拒绝访问';
      break;
    case 404:
      errorMessage = '请求出错';
      break;
    case 408:
      errorMessage = '请求超时';
      break;
    case 429:
      errorMessage = '请求频繁, 请稍后再访问';
      break;
    case 500:
      errorMessage = '服务器开小差啦,请稍后再试~';
      break;
    case 501:
      errorMessage = '服务未实现';
      break;
    case 502:
      errorMessage = '网络错误';
      break;
    case 503:
      errorMessage = '服务不可用';
      break;
    case 504:
      errorMessage = '网络超时';
      break;
    case 505:
      errorMessage = 'HTTP 版本不受支持';
      break;
  }
  if (error.errMsg?.includes('timeout')) errorMessage = '请求超时';
  // #ifdef H5
  if (error.errMsg?.includes('Network'))
    errorMessage = window.navigator.onLine ? '服务器异常' : '请检查您的网络连接';
  // #endif

  if (error.config.custom.showError) {
    uni.showToast({
      title: error.data?.msg || errorMessage,
      icon: 'none',
      mask: true,
    });
  }

  return false;
}

function isActive({ custom }) {
  return (runtime.isCurrentAuthSession?.(custom.authSession) ?? true) &&
    (custom.session === undefined || custom.session === runtime.user?.session);
}

function canRenew({ custom, url }) {
  return custom.isToken && !url.startsWith('/member/auth/');
}

function expireSession() {
  runtime.user.logout();
  runtime.showAuthModal();
  return false;
}

async function refreshSession(session) {
  const result = await runtime.refreshToken(getRefreshToken()).catch(() => false);
  const user = runtime.user;
  if (session !== user.session) return false;
  if (result?.code !== 0 || !result.data?.accessToken) return expireSession();
  user.replaceTokens(result.data.accessToken, result.data.refreshToken || getRefreshToken());
  return true;
}

// 同一会员的所有请求共用一次刷新。迟到的旧令牌 401 复用已刷新的令牌。
let pendingRefresh;
async function retryUnauthorized(config) {
  const { session, retried } = config.custom;
  if (!runtime.user?.isLogin) return false;
  if (retried || !getRefreshToken()) return expireSession();
  if (config.header.Authorization === getAccessToken()) {
    if (pendingRefresh?.session !== session) {
      const promise = refreshSession(session).finally(() => {
        if (pendingRefresh?.session === session) pendingRefresh = undefined;
      });
      pendingRefresh = { session, promise };
    }
    if (!(await pendingRefresh.promise) || !isActive(config)) return false;
  }
  config.custom.retried = true;
  return request(config);
}

/** 获得访问令牌 */
export const getAccessToken = () => {
  return uni.getStorageSync('token');
};

/** 获得刷新令牌 */
export const getRefreshToken = () => {
  return uni.getStorageSync('refresh-token');
};

/** 获得租户编号 */
export const getTenantId = () => {
  return uni.getStorageSync('tenant-id') || tenantId;
};

const request = (config) => {
  if (config.custom?.isToken !== false) {
    config.custom = { session: runtime.user?.session, ...config.custom };
  }
  if (!client) client = createClient();
  return client.middleware(config);
};

export default request;
