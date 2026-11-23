import { defineStore } from 'pinia';
import $share from '@/sheep/platform/share';
import { clone } from 'lodash-es';
import app from './app';
import { showAuthModal } from '@/sheep/hooks/useModal';
import UserApi from '@/sheep/api/member/user';

const defaultUserInfo = {
  avatar: '',
  nickname: '',
  gender: 0,
  mobile: '',
};

let pendingInfo;

const user = defineStore('user', {
  state: () => ({
    userInfo: clone(defaultUserInfo),
    isLogin: !!uni.getStorageSync('token'),
    lastUpdateTime: 0,
  }),

  actions: {
    async getInfo({ force = false } = {}) {
      if (pendingInfo && !force) return pendingInfo;
      const request = UserApi.getUserInfo().then((result) => {
        if (pendingInfo === request && this.isLogin && result?.code === 0) {
          this.userInfo = result.data;
          return result.data;
        }
      });
      pendingInfo = request;
      try {
        return await request;
      } finally {
        if (pendingInfo === request) pendingInfo = undefined;
      }
    },

    setToken(token = '', refreshToken = '') {
      if (token === '') {
        pendingInfo = undefined;
        this.lastUpdateTime = 0;
        uni.removeStorageSync('token');
        uni.removeStorageSync('refresh-token');
        this.isLogin = false;
      } else {
        uni.setStorageSync('token', token);
        uni.setStorageSync('refresh-token', refreshToken);
        this.isLogin = true;
        this.loginAfter();
      }
      return this.isLogin;
    },

    async updateUserData() {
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
