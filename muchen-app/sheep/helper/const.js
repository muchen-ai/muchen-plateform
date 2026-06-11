// ========== COMMON - 公共模块 ==========

/**
 * 与后端 Terminal 枚举一一对应。
 */
export const TerminalEnum = {
  UNKNOWN: 0,
  WECHAT_MINI_PROGRAM: 10,
  WECHAT_WAP: 11,
  H5: 20,
  APP: 31,
};

/**
 * 将 uni-app 提供的平台转换为后端所需的 terminal 值。
 */
export const getTerminal = () => {
  const platformType = uni.getAppBaseInfo().uniPlatform;
  switch (platformType) {
    case 'app':
      return TerminalEnum.APP;
    case 'web':
      return TerminalEnum.H5;
    case 'mp-weixin':
      return TerminalEnum.WECHAT_MINI_PROGRAM;
    default:
      return TerminalEnum.UNKNOWN;
  }
};

/**
 * 分享页枚举，后续业务页按需扩展。
 */
export const SharePageEnum = {
  HOME: {
    name: '首页',
    page: '/pages/index/index',
    value: '1',
  },
};
