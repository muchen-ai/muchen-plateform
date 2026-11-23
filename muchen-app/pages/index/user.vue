<template>
  <s-layout
    title="我的"
    tabbar="/pages/index/user"
    :bgStyle="{ color: 'var(--ui-BG)' }"
    onShareAppMessage
  >
    <view class="s-root-page">
      <view class="s-root-header">
        <view class="profile-summary">
          <view class="identity">
            <view class="s-root-title nickname" role="heading" aria-level="1">{{ nickname }}</view>
            <view class="account-detail">{{ accountDetail }}</view>
          </view>
          <view class="avatar" aria-hidden="true">
            <image
              v-if="avatar && avatar !== failedAvatar"
              class="avatar-image"
              :src="avatar"
              mode="aspectFill"
              @error="failedAvatar = avatar"
            />
            <uni-icons v-else type="person" :size="28" color="var(--ui-TC-1)" />
          </view>
        </view>
        <view v-if="!userStore.isLogin" class="login-action">
          <s-primary-button @activate="goProfile">登录</s-primary-button>
        </view>
      </view>
      <view class="s-root-list">
        <s-menu-row v-if="userStore.isLogin" title="编辑昵称" icon="compose" @select="goProfile" />
        <s-menu-row title="设置" icon="gear" @select="goSetting" />
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onShow, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';

  const userStore = sheep.$store('user');
  const failedAvatar = ref('');
  const avatar = computed(() => userStore.isLogin && sheep.$url.cdn(userStore.userInfo?.avatar));
  const nickname = computed(() =>
    userStore.isLogin ? userStore.userInfo?.nickname?.trim() || '会员' : '未登录',
  );
  const accountDetail = computed(() =>
    userStore.isLogin ? userStore.userInfo?.mobile || '未绑定手机号' : '登录后可编辑昵称',
  );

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
  .profile-summary {
    display: flex;
    align-items: center;
  }

  .avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 112rpx;
    height: 112rpx;
    margin-left: 24rpx;
    overflow: hidden;
    border-radius: 50%;
    background: var(--ui-BG-2);
  }

  .avatar-image {
    width: 100%;
    height: 100%;
  }

  .identity {
    flex: 1;
    min-width: 0;
  }

  .nickname {
    word-break: break-all;
  }

  .account-detail {
    margin-top: 8rpx;
    font-size: 28rpx;
    line-height: 1.5;
    color: var(--ui-TC-1);
  }

  .login-action {
    width: 96px;
    margin-top: 28rpx;
  }
</style>
