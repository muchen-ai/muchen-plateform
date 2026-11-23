import AppConfigApi from '@/sheep/api/app/config';
import AppDecorateApi from '@/sheep/api/app/decorate';
import { defineStore } from 'pinia';
import $platform from '@/sheep/platform';
import $router from '@/sheep/router';
import user from './user';
import sys from './sys';
import { baseUrl, h5Url } from '@/sheep/config';

const DEFAULT_LOGO = '/static/logo.png';
let latestInit = 0;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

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
  }),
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
        adaptTemplate(this.template, templateResult.data || createDefaultTemplate());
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
        this.platform = {
          share: {
            methods: data.share?.methods || ['forward', 'link'],
            linkAddress: data.share?.linkAddress || h5Url,
            posterInfo: {},
            forwardInfo: {
              title: data.share?.title || data.name || defaultConfig.share.title,
              image: data.share?.image || defaultConfig.share.image,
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
    setParamsForTabbar(params = {}) {
      this.paramsForTabbar = params;
    },
    clearParamsForTabbar() {
      this.paramsForTabbar = {};
    },
  },
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'app-store',
      },
    ],
  },
});

const adaptTemplate = (appTemplate, template) => {
  if (template?.basic) {
    appTemplate.basic = clone(template.basic);
  }
  const tabBar = template?.property?.tabBar;
  if (tabBar) {
    appTemplate.basic.tabbar = tabBar;
    if (tabBar?.theme) {
      appTemplate.basic.theme = tabBar?.theme;
    }
  }
  appTemplate.home = template.home ? clone(template.home) : {};
  appTemplate.user = template?.user ? clone(template.user) : appTemplate.user;
};

export default app;
