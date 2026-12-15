import AppConfigApi from '@/sheep/api/app/config';
import AppDecorateApi from '@/sheep/api/app/decorate';
import { defineStore } from 'pinia';
import { shallowRef } from 'vue';
import $platform from '@/sheep/platform';
import $router from '@/sheep/router';
import user from './user';
import sys from './sys';
import { baseUrl, feedbackEnabled, h5Url, loginAgreements } from '@/sheep/config';

const DEFAULT_LOGO = '/static/logo.png';
let latestInit = 0;

// 预览内容只在当前窗口内生效，不能写回已发布模板缓存。
const previewTemplate = shallowRef(null);

const defaultConfig = {
  name: '沐辰应用',
  logo: DEFAULT_LOGO,
  version: '2026.04',
  cdnUrl: '',
  share: {
    methods: ['forward', 'link'],
    linkAddress: h5Url,
    title: '沐辰应用',
    image: DEFAULT_LOGO,
    desc: '通用小程序开发底座',
  },
};

function createDefaultTemplate() {
  return {
    basic: {
      theme: 'light',
      tabbar: {
        theme: 'light',
        style: {},
        items: [
          { text: '首页', url: '/pages/index/index', icon: 'home' },
          { text: '我的', url: '/pages/index/user', icon: 'user' },
        ],
      },
    },
    home: {},
    user: {
      page: {
        backgroundColor: '#f6f7f9',
      },
      navigationBar: {},
      components: [],
    },
  };
}

const app = defineStore('app', {
  state: () => ({
    paramsForTabbar: {},
    info: {
      name: defaultConfig.name,
      logo: defaultConfig.logo,
      version: '',
      copyright: '',
      copytime: '',
      cdnurl: '',
      filesystem: '',
    },
    platform: {
      share: {
        methods: [],
        forwardInfo: {},
        posterInfo: {},
        linkAddress: '',
      },
      bind_mobile: 0,
    },
    template: {
      ...createDefaultTemplate(),
    },
    shareInfo: {},
    primaryColor: '',
    agreements: {},
  }),
  getters: {
    activeTemplate: (state) => normalizeTemplate(previewTemplate.value || state.template),
    documents: (state) => ({
      用户协议: state.agreements.userAgreement || loginAgreements.用户协议,
      隐私政策: state.agreements.privacyPolicy || loginAgreements.隐私协议,
      关于我们: state.agreements.aboutUs || '',
    }),
  },
  actions: {
    async init(templateId = null) {
      const currentInit = ++latestInit;
      const networkStatus = await $platform.checkNetwork();
      if (!networkStatus) {
        $router.error('NetworkError');
      }

      if (typeof baseUrl === 'undefined') {
        $router.error('EnvError');
      }

      const [templateResult, configResult] = await Promise.all([
        templateId ? AppDecorateApi.getTemplate(templateId) : AppDecorateApi.getUsedTemplate(),
        AppConfigApi.getConfig(),
      ]);
      // 首页预览和应用启动会同时请求模板，只采用最后一次请求的结果。
      if (currentInit !== latestInit) return;
      if (templateResult?.code === 0) {
        if (templateId) this.preview(templateResult.data || {});
        else this.template = normalizeTemplate(templateResult.data);
      }
      if (configResult?.code === 0 || !this.info.version) {
        const data = configResult?.code === 0 && configResult.data ? configResult.data : defaultConfig;
        this.info = {
          name: data.name || defaultConfig.name,
          logo: data.logo || defaultConfig.logo,
          version: data.version || defaultConfig.version,
          copyright: '',
          copytime: '',
          cdnurl: data.cdnUrl || '',
          filesystem: '',
        };
        const primary = data.theme?.primaryColor;
        this.primaryColor = /^#[0-9a-f]{6}$/i.test(primary) ? primary : '';
        this.agreements = data.agreements || {};
        this.platform = {
          share: {
            methods: Array.isArray(data.share?.methods) ? data.share.methods : ['forward', 'link'],
            linkAddress: data.share?.linkAddress || h5Url,
            posterInfo: {},
            forwardInfo: {
              title: data.share?.title || data.name || defaultConfig.share.title,
              image: data.share?.image || this.info.logo,
              desc: data.share?.desc || defaultConfig.share.desc,
            },
          },
          bind_mobile: 0,
        };
      }

      const sysStore = sys();
      sysStore.setTheme();

      const userStore = user();
      if (userStore.isLogin) {
        userStore.loginAfter();
      }
      return templateResult?.code === 0 && configResult?.code === 0;
    },
    preview(template) {
      previewTemplate.value = template;
    },
    setParamsForTabbar(params = {}) {
      this.paramsForTabbar = params;
    },
    takeParamsForTabbar() {
      const params = this.paramsForTabbar;
      this.paramsForTabbar = {};
      return params;
    },
  },
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'app-store',
        paths: ['info', 'platform', 'template', 'primaryColor', 'agreements'],
      },
    ],
  },
});

function normalizeTemplate(template) {
  const result = createDefaultTemplate();
  const tabbar = template?.property?.tabBar || template?.basic?.tabbar;
  const tabs = tabbar?.items;
  const defaults = result.basic.tabbar.items;
  if (Array.isArray(tabs) && tabs.length === defaults.length &&
      defaults.every((item) => tabs.some((tab) => tab?.url === item.url && typeof tab.text === 'string' && tab.text.trim()))) {
    result.basic.tabbar = {
      ...tabbar,
      items: tabs.map((tab) => ({ ...defaults.find((item) => item.url === tab.url), ...tab })),
    };
    result.basic.theme = tabbar.theme || template?.basic?.theme || 'light';
  }
  result.home = normalizePage(template?.home);
  result.user = normalizePage(template?.user);
  return result;
}

const listComponents = ['MenuList', 'MenuGrid', 'MenuSwiper', 'Popover', 'FloatingActionButton', 'MagicCube', 'HotZone'];

function normalizePage(page) {
  if (!Array.isArray(page?.components)) return {};
  const components = [];
  for (const item of page.components) {
    if (!item?.property || typeof item.property !== 'object') continue;
    const props = { ...item.property, style: item.property.style || {} };
    if (listComponents.includes(item.id)) {
      if (!Array.isArray(props.list)) continue;
      props.list = props.list.filter((row) => row && (feedbackEnabled || !String(row.url).startsWith('/pages/feedback/')));
      if (!props.list.length) continue;
      if (item.id === 'MenuSwiper' && ![props.row, props.column].every((n) => Number.isInteger(n) && n > 0)) continue;
    } else if (item.id === 'Carousel') {
      if (!Array.isArray(props.items) || !props.items.length || !props.items.every(Boolean)) continue;
    } else if (item.id === 'NoticeBar') {
      if (!props.contents?.[0]?.text) continue;
    } else if (!['TitleBar', 'SearchBar', 'ImageBar', 'VideoPlayer', 'Divider', 'PromotionArticle'].includes(item.id)) {
      continue;
    }
    components.push({ id: item.id, property: props });
  }
  // 显式空数组表示业务要求留白，未知或损坏的组件则回退到内置页面。
  if (page.components.length && !components.length) return {};
  const nav = page.navigationBar;
  const validNav = nav && [nav.mpCells, nav.otherCells].some((items) => Array.isArray(items) && items.length);
  const navigationBar = validNav ? {
    ...nav,
    mpCells: Array.isArray(nav.mpCells) ? nav.mpCells.filter(Boolean) : [],
    otherCells: Array.isArray(nav.otherCells) ? nav.otherCells.filter(Boolean) : [],
  } : {};
  return { ...page, page: page.page || {}, navigationBar, components };
}

export default app;
