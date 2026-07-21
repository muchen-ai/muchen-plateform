<template>
  <s-layout title="我的" tabbar="/pages/index/user" navbar="normal" onShareAppMessage>
    <view class="region-page user-page">
      <view class="profile region-card">
        <view class="ss-flex ss-col-center">
          <image class="avatar" :src="avatar" mode="aspectFill" />
          <view class="ss-m-l-20">
            <view class="nickname">{{ userName }}</view>
            <view class="department">{{ department }}</view>
          </view>
        </view>
      </view>

      <uni-card title="账号信息" margin="0 0 12px" padding="0" :is-shadow="false">
        <uni-list :border="false">
          <uni-list-item title="登录账号" :right-text="userName" />
          <uni-list-item title="所属部门" :right-text="department" />
          <uni-list-item title="系统角色" :right-text="roleText" />
        </uni-list>
      </uni-card>

      <uni-card title="应用信息" margin="0" padding="0" :is-shadow="false">
        <uni-list :border="false">
          <uni-list-item title="应用名称" right-text="区域智能问数" />
          <uni-list-item title="数据范围" right-text="领导端只读" />
        </uni-list>
      </uni-card>

      <button class="logout-button" @tap="logout">退出登录</button>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed } from 'vue';
  import { onShow, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { normalizeRoleNames } from '@/region/shared/view-state';

  uni.hideTabBar({ fail: () => {} });

  const userStore = sheep.$store('user');
  const avatar = computed(() => userStore.userInfo.avatar || '/static/logo.png');
  const userName = computed(
    () => userStore.userInfo.userName || userStore.userInfo.username || '系统管理员',
  );
  const department = computed(() => userStore.userInfo.deptName || '未分配部门');
  const roleText = computed(() => normalizeRoleNames(userStore.userInfo.roles).join('、') || '系统管理员');

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };

  const logout = async () => {
    await userStore.logout();
    showAuthModal('accountLogin');
  };

  onShow(() => {
    if (ensureLogin()) userStore.updateUserData();
  });

  onPullDownRefresh(async () => {
    if (ensureLogin()) await userStore.updateUserData();
    uni.stopPullDownRefresh();
  });
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .user-page {
    padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
  }

  .profile {
    margin-bottom: 24rpx;
    padding: 30rpx;
  }

  .avatar {
    width: 96rpx;
    height: 96rpx;
    border-radius: 48rpx;
    background: #eef1f5;
  }

  .nickname {
    font-size: 32rpx;
    font-weight: 700;
    color: #17385e;
  }

  .department {
    margin-top: 8rpx;
    font-size: 24rpx;
    color: #6b7280;
  }

  .logout-button {
    margin-top: 36rpx;
    border: 1rpx solid #d5e0ec;
    border-radius: 12rpx;
    background: #fff;
    color: #b53731;
    font-size: 28rpx;
  }
</style>
