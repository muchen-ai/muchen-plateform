import { defineStore } from 'pinia';
import $platform from '@/sheep/platform';
import $router from '@/sheep/router';
import user from './user';
import sys from './sys';
import { h5Url } from '@/sheep/config';
import { createRegionalAppConfig, createRegionalTemplate } from '@/region/shared/app-config';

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
    template: createRegionalTemplate(),
    shareInfo: {},
  }),
  actions: {
    async init() {
      const networkStatus = await $platform.checkNetwork();
      if (!networkStatus) {
        $router.error('NetworkError');
      }

      const data = createRegionalAppConfig({ h5Url });
      this.template = createRegionalTemplate();

      this.info = {
        name: data.name,
        logo: data.logo,
        version: data.version,
        copyright: '',
        copytime: '',
        cdnurl: data.cdnUrl,
        filesystem: '',
      };
      this.platform = {
        share: {
          methods: data.share.methods,
          linkAddress: data.share.linkAddress,
          posterInfo: {},
          forwardInfo: {
            title: data.share.title,
            image: data.share.image,
            desc: data.share.desc,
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

export default app;
