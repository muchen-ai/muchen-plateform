const PRODUCT_NAME = '区域智能问数';
const PRODUCT_DESCRIPTION = '宏观经济数据决策服务';
const DEFAULT_LOGO = '/static/logo.png';

export const REGION_TABBAR_ITEMS = Object.freeze([
  Object.freeze({ text: '总览', url: '/pages/index/index', icon: 'home' }),
  Object.freeze({ text: '指标', url: '/pages/region/indicators', icon: 'list' }),
  Object.freeze({ text: '预警', url: '/pages/region/alerts', icon: 'notification' }),
  Object.freeze({ text: '专题', url: '/pages/region/departments', icon: 'map' }),
  Object.freeze({ text: '我的', url: '/pages/index/user', icon: 'person' }),
]);

const cloneTabbarItems = () => REGION_TABBAR_ITEMS.map((item) => ({ ...item }));

export function createRegionalAppConfig({ h5Url = '' } = {}) {
  return {
    name: PRODUCT_NAME,
    logo: DEFAULT_LOGO,
    version: '2026.04',
    cdnUrl: '',
    share: {
      methods: ['forward', 'link'],
      linkAddress: h5Url,
      title: PRODUCT_NAME,
      image: DEFAULT_LOGO,
      desc: PRODUCT_DESCRIPTION,
    },
  };
}

export function createRegionalTemplate() {
  return {
    basic: {
      theme: 'light',
      tabbar: {
        theme: 'light',
        mode: 1,
        style: {
          bgType: 'color',
          bgColor: '#ffffff',
          color: '#7a8798',
          activeColor: '#1769e8',
        },
        items: cloneTabbarItems(),
      },
    },
    home: {
      page: { backgroundColor: '#f4f7fb' },
      navigationBar: {},
      components: [],
    },
    user: {
      page: { backgroundColor: '#f4f7fb' },
      navigationBar: {},
      components: [],
    },
  };
}
