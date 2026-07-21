const OVERVIEW_URL = '/pages/index/index';

function encodeOptions(options = {}) {
  return Object.entries(options)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
}

export function buildCurrentPageUrl(page) {
  const pageMeta = page?.$page || {};
  const rawRoute = page?.route || pageMeta.route || String(pageMeta.fullPath || '').split('?')[0];
  const route = String(rawRoute || '').replace(/^\/+/, '');
  if (!/^pages\/[a-zA-Z0-9_/-]+$/.test(route)) return OVERVIEW_URL;

  const query = encodeOptions(page?.options || pageMeta.options || {});
  return `/${route}${query ? `?${query}` : ''}`;
}

export function relaunchCurrentPageAfterLogin({ pages, relaunch } = {}) {
  const pageStack = pages || (typeof getCurrentPages === 'function' ? getCurrentPages() : []);
  const navigate = relaunch || ((options) => uni.reLaunch(options));
  const url = buildCurrentPageUrl(pageStack[pageStack.length - 1]);
  navigate({ url });
  return url;
}
