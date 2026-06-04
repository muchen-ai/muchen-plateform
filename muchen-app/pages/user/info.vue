<!-- 用户信息 -->
<template>
  <s-layout title="个人资料" class="set-userinfo-wrap">
    <view class="profile-page ss-p-24">
      <view class="avatar-wrap ss-flex ss-row-center ss-col-center">
        <image class="avatar" :src="state.model.avatar || '/static/logo.png'" mode="aspectFill" />
      </view>
      <view class="form-card ss-m-t-24">
        <view class="field">
          <text class="label">昵称</text>
          <input v-model="state.model.nickname" class="input" placeholder="请输入昵称" />
        </view>
        <view class="field">
          <text class="label">手机号</text>
          <input v-model="state.model.mobile" class="input" placeholder="请输入手机号" />
        </view>
      </view>
      <button class="save-btn" @tap="onSubmit">保存</button>
    </view>
  </s-layout>
</template>

<script setup>
  import { reactive, onBeforeMount } from 'vue';
  import sheep from '@/sheep';
  import { clone } from 'lodash-es';
  import UserApi from '@/sheep/api/member/user';

  const state = reactive({
    model: {},
  });

  async function getUserInfo() {
    state.model = clone(sheep.$store('user').userInfo);
  }

  async function onSubmit() {
    const { code } = await UserApi.updateUser(state.model);
    if (code !== 0) {
      return;
    }
    await sheep.$store('user').getInfo();
    uni.showToast({
      title: '保存成功',
      icon: 'none',
    });
    sheep.$router.back();
  }

  onBeforeMount(() => {
    getUserInfo();
  });
</script>

<style lang="scss" scoped>
  .profile-page {
    min-height: 100vh;
    background: #f6f7f9;
  }

  .avatar-wrap,
  .form-card {
    background: #fff;
    border-radius: 12rpx;
    padding: 28rpx;
  }

  .avatar {
    width: 140rpx;
    height: 140rpx;
    border-radius: 70rpx;
    background: #eef1f5;
  }

  .field {
    height: 96rpx;
    display: flex;
    align-items: center;
    border-bottom: 1px solid #f0f2f5;
  }

  .field:last-child {
    border-bottom: 0;
  }

  .label {
    width: 140rpx;
    font-size: 28rpx;
    color: #374151;
  }

  .input {
    flex: 1;
    font-size: 28rpx;
    color: #111827;
  }

  .save-btn {
    margin-top: 32rpx;
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 12rpx;
    background: #1677ff;
    color: #fff;
    font-size: 30rpx;
  }
</style>
