import AppConfigApi from '@/sheep/api/app/config';
import AppDecorateApi from '@/sheep/api/app/decorate';
import { defineStore } from 'pinia';
import $platform from '@/sheep/platform';
import $router from '@/sheep/router';
import user from './user';
import sys from './sys';
import { baseUrl, h5Url } from '@/sheep/config';

const DEFAULT_LOGO = '/static/logo.png';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function createDefaultConfig() {
  return {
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
}

function createMenuItem(title, subtitle, url) {
  return {
    title,
    subtitle,
    url,
    iconUrl: '',
    titleColor: '#1f2937',
    subtitleColor: '#6b7280',
    badge: {
      show: false,
      text: '',
      bgColor: '#ff4d4f',
      textColor: '#ffffff',
    },
  };
}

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
    home: {
      page: {
        backgroundColor: '#f6f7f9',
      },
      navigationBar: {},
      components: [
        {
          id: 'TitleBar',
          property: {
            title: '沐辰应用',
            description: '通用小程序开发底座',
            textAlign: 'left',
            titleColor: '#111827',
            titleSize: 20,
            titleWeight: 600,
            descriptionColor: '#6b7280',
            descriptionSize: 13,
            descriptionWeight: 400,
            height: 64,
            marginLeft: 16,
            bgImgUrl: '',
            more: {
              show: false,
            },
            style: {
              bgType: 'color',
              bgColor: '#ffffff',
            },
          },
        },
        {
          id: 'MenuGrid',
          property: {
            column: 2,
            row: 1,
            border: false,
            space: 0,
            list: [
              createMenuItem('服务入口', 'WebView 示例', '/pages/public/webview?title=服务入口'),
              createMenuItem('配置示例', '自定义页面', '/pages/index/page'),
            ],
            style: {
              bgType: 'color',
              bgColor: '#ffffff',
            },
          },
        },
      ],
    },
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
      name: '',
      logo: '',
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
      const networkStatus = await $platform.checkNetwork();
      if (!networkStatus) {
        $router.error('NetworkError');
      }

      if (typeof baseUrl === 'undefined') {
        $router.error('EnvError');
      }

      await adaptTemplate(this.template, templateId);

      const defaultConfig = createDefaultConfig();
      const configResult = await AppConfigApi.getConfig();
      const data = configResult?.code === 0 && configResult?.data ? configResult.data : defaultConfig;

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

      const sysStore = sys();
      sysStore.setTheme();

      const userStore = user();
      if (userStore.isLogin) {
        userStore.loginAfter();
      }
      return true;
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

const adaptTemplate = async (appTemplate, templateId) => {
  const result = templateId ? await AppDecorateApi.getTemplate(templateId) : await AppDecorateApi.getUsedTemplate();
  const template = result?.code === 0 && result?.data ? result.data : createDefaultTemplate();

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
  appTemplate.home = template?.home ? clone(template.home) : appTemplate.home;
  appTemplate.user = template?.user ? clone(template.user) : appTemplate.user;
};

export default app;
