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
    session: 0,
    lastUpdateTime: 0,
  }),

  actions: {
    async getInfo({ force = false } = {}) {
      if (pendingInfo && !force) return pendingInfo;
      const request = UserApi.getUserInfo().then((result) => {
        if (pendingInfo === request && this.isLogin && result?.code === 0 && result.data) {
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
      // 登录、退出会切换身份。仅刷新令牌时保留当前会员和在途请求。
      this.session++;
      pendingInfo = undefined;
      this.lastUpdateTime = 0;
      this.userInfo = clone(defaultUserInfo);
      if (!token) {
        uni.removeStorageSync('token');
        uni.removeStorageSync('refresh-token');
        this.isLogin = false;
      } else {
        this.replaceTokens(token, refreshToken);
        this.isLogin = true;
        this.loginAfter();
      }
      return this.isLogin;
    },

    replaceTokens(token, refreshToken) {
      uni.setStorageSync('token', token);
      uni.setStorageSync('refresh-token', refreshToken);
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
    },

    async loginAfter() {
      const session = this.session;
      await this.updateUserData();
      if (session !== this.session || !this.isLogin) return;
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
