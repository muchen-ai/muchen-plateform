<template>
  <s-layout :bgStyle="{ color: 'var(--ui-BG)' }" title="系统设置" :onShareAppMessage="false">
    <view class="s-root-page">
      <view class="s-root-header">
        <view class="s-root-title">{{ appInfo.name }}</view>
        <view class="version">当前版本 {{ appInfo.version }}</view>
      </view>
      <view class="s-root-list">
        <s-menu-row title="关于我们" icon="info" @select="read('关于我们')" />
        <s-menu-row title="用户协议" icon="paperplane" @select="read('用户协议')" />
        <s-menu-row title="隐私政策" icon="locked" @select="read('隐私政策')" />
      </view>
      <view v-if="user.isLogin" class="logout">
        <s-primary-button @activate="onLogout">退出登录</s-primary-button>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed } from 'vue';
  import sheep from '@/sheep';
  import AuthUtil from '@/sheep/api/member/auth';

  const appInfo = computed(() => sheep.$store('app').info);
  const user = sheep.$store('user');

  function read(title) {
    sheep.$router.go('/pages/public/richtext', { title });
  }

  function onLogout() {
    uni.showModal({
      title: '退出登录',
      content: '确认退出当前账号？',
      confirmText: '退出',
      success: ({ confirm }) => {
        if (!confirm) return;
        // 注销请求使用当前令牌，本地状态立即失效，避免旧会话的迟到响应重新登录。
        AuthUtil.logout().catch(() => false);
        user.logout();
        sheep.$router.go('/pages/index/user');
      },
    });
  }
</script>

<style lang="scss" scoped>
  .version {
    margin-top: 12rpx;
    font-size: 28rpx;
    color: var(--ui-TC-1);
  }

  .logout {
    margin-top: 48rpx;
  }
</style>
