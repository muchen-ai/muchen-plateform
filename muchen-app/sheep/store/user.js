import { defineStore } from 'pinia';
import $share from '@/sheep/platform/share';
import { clone } from 'lodash-es';
import app from './app';
import { showAuthModal } from '@/sheep/hooks/useModal';
import UserApi from '@/sheep/api/member/user';
import { createDemoSession } from '@/region/mock';

const defaultUserInfo = {
  avatar: '',
  nickname: '',
  gender: 0,
  mobile: '',
};
const isPrototypeMockMode = import.meta.env.MUCHEN_REGION_DATA_MODE === 'mock';

const user = defineStore('user', {
  state: () =>
    isPrototypeMockMode
      ? createDemoSession()
      : {
          userInfo: clone(defaultUserInfo),
          isLogin: !!uni.getStorageSync('token'),
          lastUpdateTime: 0,
        },

  actions: {
    applyPrototypeDemoSession() {
      const session = createDemoSession();
      this.$patch({
        userInfo: { ...session.userInfo },
        isLogin: session.isLogin,
        lastUpdateTime: session.lastUpdateTime,
      });
      return this.userInfo;
    },

    async getInfo() {
      if (isPrototypeMockMode) {
        return this.applyPrototypeDemoSession();
      }
      const result = await UserApi.getUserInfo();
      if (!result) {
        return false;
      }
      const { code, data } = result;
      if (code === 403) {
        this.resetUserData();
        showAuthModal();
        return;
      }
      if (code !== 0) {
        return false;
      }
      this.userInfo = data;
      return Promise.resolve(data);
    },

    async loginWithTokens({ accessToken = '', refreshToken = '' } = {}) {
      if (!accessToken) {
        this.resetUserData();
        return false;
      }

      try {
        uni.setStorageSync('token', accessToken);
        uni.setStorageSync('refresh-token', refreshToken);

        const userInfo = await this.getInfo();
        if (!userInfo) {
          this.resetUserData();
          showAuthModal();
          return false;
        }

        this.isLogin = true;
        $share.getShareInfo();
        if (app().platform.bind_mobile && !this.userInfo.mobile) {
          showAuthModal('changeMobile');
        }
        return true;
      } catch (e) {
        this.resetUserData();
        showAuthModal();
        return false;
      }
    },

    setToken(token = '', refreshToken = '') {
      if (token === '') {
        this.isLogin = false;
        uni.removeStorageSync('token');
        uni.removeStorageSync('refresh-token');
      } else {
        this.isLogin = true;
        uni.setStorageSync('token', token);
        uni.setStorageSync('refresh-token', refreshToken);
        this.loginAfter();
      }
      return this.isLogin;
    },

    async updateUserData() {
      if (isPrototypeMockMode) {
        return this.applyPrototypeDemoSession();
      }
      if (!this.isLogin) {
        this.resetUserData();
        return;
      }
      const nowTime = new Date().getTime();
      if (this.lastUpdateTime + 5000 > nowTime) {
        return;
      }
      this.lastUpdateTime = nowTime;

      await this.getInfo();
      return this.userInfo;
    },

    resetUserData() {
      this.setToken();
      this.userInfo = clone(defaultUserInfo);
    },

    async loginAfter() {
      await this.updateUserData();
      $share.getShareInfo();

      if (app().platform.bind_mobile && !this.userInfo.mobile) {
        showAuthModal('changeMobile');
      }
    },

    async logout() {
      this.resetUserData();
      return !this.isLogin;
    },
  },
  persist: {
    enabled: true,
    strategies: [
      {
        key: 'user-store',
      },
    ],
  },
});

export default user;
