<template>
  <s-layout title="我的" tabbar="/pages/index/user" navbar="normal" onShareAppMessage>
    <view class="user-page ss-p-24">
      <view class="profile ss-flex ss-col-center ss-row-between">
        <view class="ss-flex ss-col-center">
          <image class="avatar" :src="avatar" mode="aspectFill" />
          <view class="ss-m-l-20">
            <view class="nickname">{{ nickname }}</view>
            <view class="mobile">{{ mobile }}</view>
          </view>
        </view>
        <button class="ss-reset-button edit-btn" @tap="goProfile">编辑</button>
      </view>

      <view class="menu ss-m-t-24">
        <view class="menu-item" @tap="goProfile">个人资料</view>
        <view class="menu-item" @tap="goSetting">设置</view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed } from 'vue';
  import { onShow, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';

  uni.hideTabBar({ fail: () => {} });

  const userStore = sheep.$store('user');
  const avatar = computed(() => userStore.userInfo.avatar || '/static/logo.png');
  const nickname = computed(() => userStore.userInfo.nickname || (userStore.isLogin ? '沐辰用户' : '未登录'));
  const mobile = computed(() => userStore.userInfo.mobile || (userStore.isLogin ? '暂未绑定手机号' : '点击编辑登录'));

  const goProfile = () => {
    if (!userStore.isLogin) {
      sheep.$router.go('/pages/index/login');
      return;
    }
    sheep.$router.go('/pages/user/info');
  };

  const goSetting = () => {
    sheep.$router.go('/pages/public/setting');
  };

  onShow(() => {
    userStore.updateUserData();
  });

  onPullDownRefresh(() => {
    userStore.updateUserData();
    setTimeout(() => {
      uni.stopPullDownRefresh();
    }, 800);
  });
</script>

<style lang="scss" scoped>
  .user-page {
    min-height: 100vh;
    background: #f6f7f9;
  }

  .profile,
  .menu {
    background: #fff;
    border-radius: 12rpx;
    padding: 28rpx;
  }

  .avatar {
    width: 96rpx;
    height: 96rpx;
    border-radius: 48rpx;
    background: #eef1f5;
  }

  .nickname {
    font-size: 32rpx;
    font-weight: 600;
    color: #1f2937;
  }

  .mobile {
    margin-top: 8rpx;
    font-size: 24rpx;
    color: #6b7280;
  }

  .edit-btn {
    color: #1677ff;
    font-size: 26rpx;
  }

  .menu-item {
    height: 88rpx;
    line-height: 88rpx;
    border-bottom: 1px solid #f0f2f5;
    color: #1f2937;
    font-size: 28rpx;
  }

  .menu-item:last-child {
    border-bottom: 0;
  }
</style>
