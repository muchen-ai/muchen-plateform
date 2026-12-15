import $store from '@/sheep/store';
import { feedbackEnabled } from '@/sheep/config';
import { openAccountLogin, showAuthModal, showShareModal } from '@/sheep/hooks/useModal';
import { isString, isEmpty, startsWith, isObject, isNil } from 'lodash-es';

let navigating = false;

const go = (
  path,
  params = {},
  options = {
    redirect: false,
  },
) => {
  let page = ''; // 跳转页面
  let query = ''; // 页面参数
  let url = ''; // 跳转页面完整路径

  if (isString(path)) {
    // 判断跳转类型是 path ｜ 还是http
    if (/^https?:\/\//i.test(path)) {
      // #ifdef H5
      window.location = path;
      return;
      // #endif
      // #ifndef H5
      page = `/pages/public/webview`;
      query = `url=${encodeURIComponent(path)}`;
      // #endif
    } else if (startsWith(path, 'action:')) {
      handleAction(path);
      return;
    } else {
      const separator = path.indexOf('?');
      page = separator < 0 ? path : path.slice(0, separator);
      query = separator < 0 ? '' : path.slice(separator + 1);
    }
    if (!isEmpty(params)) {
      let query2 = paramsToQuery(params);
      if (isEmpty(query)) {
        query = query2;
      } else {
        query += '&' + query2;
      }
    }
  }

  if (isObject(path)) {
    return go(path.url, path.params || params, options);
  }

  const nextRoute = ROUTES_MAP[page];

  // 未找到指定跳转页面
  // mark: 跳转404页
  if (!nextRoute) {
    console.log(`%c跳转路径参数错误<${page || 'EMPTY'}>`, 'color:red;background:yellow');
    return;
  }

  url = page;
  if (!isEmpty(query)) {
    url += `?${query}`;
  }

  if (!feedbackEnabled && page.startsWith('/pages/feedback/')) return;

  // 页面登录拦截
  if (nextRoute.meta?.auth && !$store('user').isLogin) {
    showAuthModal('smsLogin', { url, redirect: options.redirect });
    return;
  }

  if (navigating) return;
  let navigate = options.redirect ? uni.redirectTo : uni.navigateTo;
  if (TABBAR.includes(page)) {
    if (!query && getCurrentPage()?.route === page.slice(1)) return;
    // switchTab 不接收查询串，目标栏目从 store 取参数。
    $store('app').setParamsForTabbar(queryToParams(query));
    navigate = uni.switchTab;
    url = page;
  }

  navigating = true;
  navigate({
    url,
    complete: () => {
      navigating = false;
    },
  });
};

function paramsToQuery(params) {
  return Object.entries(params)
    .filter(([, value]) => !isNil(value))
    .map(([key, value]) => encodeURIComponent(key) + '=' + encodeURIComponent(value))
    .join('&');
}

function decodeParam(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function queryToParams(query) {
  const params = {};
  for (const pair of query.split('&')) {
    if (!pair) continue;
    const [key, ...value] = pair.split('=');
    params[decodeParam(key)] = decodeParam(value.join('='));
  }
  return params;
}

// 扫码、刷新或外部链接直达受保护页面时，复用应用内登录和续接逻辑。
function requireLogin(path, params = {}) {
  if (!feedbackEnabled && path.startsWith('/pages/feedback/')) {
    go('/pages/index/index');
    return false;
  }
  if ($store('user').isLogin) return true;
  const query = paramsToQuery(params);
  openAccountLogin({ url: query ? path + '?' + query : path });
  return false;
}

function back() {
  if (hasHistory()) {
    uni.navigateBack();
    return;
  }
  const route = getCurrentPage()?.route;
  go(ROUTES_MAP[`/${route}`]?.meta?.backFallback || '/pages/index/index');
}

function redirect(path, params = {}) {
  go(path, params, {
    redirect: true,
  });
}

// H5 外部浏览器历史不属于应用页面栈。
function hasHistory() {
  return getCurrentPages().length > 1;
}

function getCurrentRoute(field = '') {
  let currentPage = getCurrentPage();
  // #ifdef MP
  currentPage.$page['route'] = currentPage.route;
  currentPage.$page['options'] = currentPage.options;
  // #endif
  if (field !== '') {
    return currentPage.$page[field];
  } else {
    return currentPage.$page;
  }
}

function getCurrentPage() {
  let pages = getCurrentPages();
  return pages[pages.length - 1];
}

function handleAction(path) {
  const action = path.split(':');
  switch (action[1]) {
    case 'showShareModal':
      showShareModal();
      break;
  }
}

function error(errCode, errMsg = '') {
  redirect('/pages/public/error', {
    errCode,
    errMsg,
  });
}

export default {
  go,
  requireLogin,
  decodeParam,
  queryToParams,
  back,
  hasHistory,
  redirect,
  getCurrentPage,
  getCurrentRoute,
  error,
};
