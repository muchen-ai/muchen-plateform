<template>
  <s-layout title="我的" tabbar="/pages/index/user" navbar="normal" onShareAppMessage>
    <view class="user-page ss-p-24">
      <view class="profile ss-flex ss-col-center ss-row-between">
        <image class="avatar" :src="avatar" mode="aspectFill" />
        <view class="identity ss-m-l-20">
          <view class="nickname">{{ nickname }}</view>
          <view class="mobile">{{ userStore.isLogin ? (userStore.userInfo.mobile || '未绑定手机号') : '登录后可修改个人资料' }}</view>
        </view>
        <button class="ss-reset-button edit-btn" @tap="goProfile">
          {{ userStore.isLogin ? '编辑昵称' : '登录' }}
        </button>
      </view>
      <view class="menu ss-m-t-24">
        <button class="ss-reset-button menu-item" @tap="goSetting">
          设置
          <text aria-hidden="true" class="cicon-forward" />
        </button>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed } from 'vue';
  import { onShow, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';

  const userStore = sheep.$store('user');
  const avatar = computed(() => (userStore.isLogin && userStore.userInfo.avatar) || '/static/logo.png');
  const nickname = computed(() => userStore.isLogin ? (userStore.userInfo.nickname || '会员') : '未登录');

  const goProfile = () => sheep.$router.go('/pages/user/info');
  const goSetting = () => sheep.$router.go('/pages/public/setting');

  async function refreshAccount(force) {
    if (!userStore.isLogin) return;
    try {
      if (force) await userStore.getInfo();
      else await userStore.updateUserData();
    } catch {
      // 请求层负责提示错误或重新登录，个人中心保留最近一次资料。
    }
  }

  onShow(() => refreshAccount(false));
  onPullDownRefresh(async () => {
    await refreshAccount(true);
    uni.stopPullDownRefresh();
  });
</script>

<style lang="scss" scoped>
  .profile,
  .menu {
    background: var(--ui-BG);
    border-radius: 12rpx;
    padding: 28rpx;
  }

  .avatar {
    flex-shrink: 0;
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    background: var(--ui-BG-2);
  }

  .identity {
    flex: 1;
    min-width: 0;
  }

  .nickname {
    font-size: 32rpx;
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .mobile {
    margin-top: 8rpx;
    font-size: 24rpx;
    color: var(--ui-TC-1);
  }

  .edit-btn {
    min-height: 88rpx;
    padding: 0 12rpx;
    margin-left: 16rpx;
    color: var(--ui-BG-Main, #1677ff);
    font-size: 28rpx;
  }

  .menu {
    padding: 0 28rpx;
  }

  .menu-item {
    width: 100%;
    min-height: 88rpx;
    justify-content: space-between;
    font-size: 28rpx;
  }
</style>
