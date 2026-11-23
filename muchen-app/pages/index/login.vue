<!-- 微信公众号授权回调；普通登录入口回到「我的」复用登录表单。 -->
<template>
  <view class="login-status">
    <text>{{ message }}</text>
    <button v-if="failed" @tap="openAccountLogin()">返回我的</button>
  </view>
</template>

<script setup>
  import { ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { openAccountLogin } from '@/sheep/hooks/useModal';

  const message = ref('正在打开登录…');
  const failed = ref(false);

  onLoad(async (options) => {
    // #ifdef H5
    new URLSearchParams(location.search).forEach((value, key) => {
      options[key] = value;
    });
    const { event, code, state } = options;
    if (event === 'login' || event === 'bind') {
      message.value = '正在处理微信授权…';
      const returnUrl = sessionStorage.getItem('returnUrl') || uni.getStorageSync('returnUrl');
      sessionStorage.removeItem('returnUrl');
      uni.removeStorageSync('returnUrl');
      try {
        const provider = sheep.$platform.useProvider();
        const result = code && provider && await provider[event](code, state);
        if (result) {
          if (returnUrl?.startsWith(location.origin + '/')) {
            location.replace(returnUrl);
          } else {
            openAccountLogin();
          }
          return;
        }
      } catch {
        // 失败时留在回调页，允许回到「我的」改用手机号登录。
      }
      message.value = '微信授权未完成，请返回后重试。';
      failed.value = true;
      return;
    }
    // #endif
    openAccountLogin();
  });
</script>

<style scoped>
  .login-status {
    padding: 64rpx 32rpx;
    text-align: center;
  }
  .login-status button {
    margin-top: 32rpx;
  }
</style>
