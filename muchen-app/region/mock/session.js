export const PROTOTYPE_CITY = '兰州市';
export const PROTOTYPE_PERIOD = '2026年6月';
export const PROTOTYPE_NOW = '2026-07-22 09:36';

export const createDemoSession = () => ({
  isLogin: true,
  userInfo: {
    id: 1,
    username: 'xinxingAdmin',
    userName: 'xinxingAdmin',
    nickname: '兰州市区域智能问数演示用户',
    deptName: '兰州市统计局',
    roles: ['superAdmin'],
    avatar: '/static/regional/logo-mark.png',
    mobile: '',
  },
  lastUpdateTime: 0,
});
