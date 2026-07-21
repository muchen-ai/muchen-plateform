<template>
  <view class="login-page">
    <view class="login-visual"><view class="orbit orbit-one"/><view class="orbit orbit-two"/><view class="login-brand"><view>R</view><text>区域智能问数</text></view><text>宏观经济数据决策服务</text></view>
    <view class="login-panel"><text class="login-title">登录工作台</text><text class="login-subtitle">使用指标采集平台账号登录</text>
      <input v-model.trim="form.userName" class="input" placeholder="用户名" maxlength="64" />
      <input v-model="form.password" class="input" placeholder="密码" password maxlength="128" @confirm="submit" />
      <text v-if="error" class="login-error">{{ error }}</text>
      <button class="login-button" :loading="loading" @tap="submit">登录</button>
      <text class="login-note">仅限已授权的系统管理员访问</text>
    </view>
  </view>
</template>

<script setup>
  import { reactive, ref } from 'vue';
  import { regionalApi } from '@/region/api/client';
  import { isLeadershipUser, regionalSession } from '@/region/shared/session';
  const form = reactive({ userName: '', password: '' }); const loading = ref(false); const error = ref('');
  async function submit() {
    if (!form.userName || !form.password) { error.value = '请输入用户名和密码'; return; }
    loading.value = true; error.value = '';
    try {
      const tokens = await regionalApi.login(form);
      uni.setStorageSync('regional-token', tokens.token);
      uni.setStorageSync('regional-refresh-token', tokens.refreshToken || '');
      const user = await regionalApi.getUserInfo();
      if (!isLeadershipUser(user)) {
        regionalSession.clear();
        error.value = '该账号未获领导端访问权限';
        return;
      }
      regionalSession.save(tokens, user);
      uni.reLaunch({ url: '/pages/index/index' });
    } catch (cause) { error.value = cause?.message || '登录失败，请检查账号和密码'; }
    finally { loading.value = false; }
  }
</script>

<style lang="scss" scoped>
.login-page { min-height: 100vh; background: #eef4fb; }.login-visual { position: relative; display: flex; height: 460rpx; overflow: hidden; padding: calc(54rpx + env(safe-area-inset-top)) 48rpx 0; box-sizing: border-box; background: linear-gradient(145deg,#061a39,#12498e); color: #c8e2ff; flex-direction: column; gap: 26rpx; }.login-brand { z-index: 1; display: flex; align-items: center; gap: 14rpx; color: #fff; font-size: 38rpx; font-weight: 700; }.login-brand view { display: grid; width: 50rpx; height: 50rpx; place-items: center; border: 2rpx solid #8acbff; border-radius: 16rpx; color: #bce8ff; font-size: 28rpx; }.login-visual > text { z-index: 1; font-size: 26rpx; }.orbit { position: absolute; border: 2rpx solid rgba(113,194,255,.24); border-radius: 50%; }.orbit-one { right: -90rpx; bottom: -120rpx; width: 500rpx; height: 500rpx; }.orbit-two { right: 50rpx; bottom: -30rpx; width: 280rpx; height: 280rpx; }.login-panel { min-height: 520rpx; margin-top: -62rpx; padding: 46rpx 40rpx; border-radius: 34rpx 34rpx 0 0; background: #fff; box-sizing: border-box; }.login-title { display: block; color: #112b51; font-size: 40rpx; font-weight: 700; }.login-subtitle { display: block; margin: 14rpx 0 38rpx; color: #7b8ca4; font-size: 25rpx; }.input { height: 92rpx; margin-bottom: 20rpx; padding: 0 24rpx; border: 1rpx solid #dce6f2; border-radius: 16rpx; background: #f8fbff; box-sizing: border-box; color: #1a3154; font-size: 28rpx; }.login-error { display: block; margin: -6rpx 0 16rpx; color: #d44343; font-size: 23rpx; }.login-button { height: 92rpx; margin-top: 18rpx; border-radius: 16rpx; background: #1769e8; color: #fff; font-size: 30rpx; line-height: 92rpx; }.login-note { display: block; margin-top: 28rpx; text-align: center; color: #91a0b5; font-size: 22rpx; }
</style>
