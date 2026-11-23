<template>
  <s-layout title="个人资料">
    <view class="profile-page ss-p-24">
      <view v-if="!userStore.isLogin" class="panel status">
        <text>请重新登录后继续编辑</text>
        <button class="action" @tap="showAuthModal()">登录</button>
      </view>
      <view v-else-if="phase === 'loading' || phase === 'load-error'" class="panel status">
        <text>{{ phase === 'loading' ? '正在读取个人资料…' : '暂时无法读取个人资料' }}</text>
        <button v-if="phase === 'load-error'" class="action" @tap="loadProfile">重新加载</button>
      </view>
      <template v-else>
        <view class="panel">
          <view class="field">
            <label for="profile-nickname" class="label">昵称</label>
            <input
              id="profile-nickname"
              v-model="nickname"
              class="input"
              :disabled="phase !== 'editing'"
              :maxlength="30"
              placeholder="请输入昵称"
              confirm-type="done"
              @input="error = ''"
              @confirm="saveNickname"
            />
          </view>
          <view class="field">
            <text class="label">手机号</text>
            <text>{{ userStore.userInfo.mobile || '未绑定' }}</text>
          </view>
        </view>
        <view v-if="error" role="alert" class="error">{{ error }}</view>
        <button
          v-if="phase === 'sync-error'"
          class="action"
          @tap="loadProfile"
        >重新同步</button>
        <button
          v-else
          class="action"
          :disabled="phase !== 'editing' || nickname.trim() === userStore.userInfo.nickname"
          :loading="phase === 'saving' || phase === 'syncing'"
          @tap="saveNickname"
        >保存</button>
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import { ref, watch } from 'vue';
  import { onLoad, onUnload } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import UserApi from '@/sheep/api/member/user';
  import { openAccountLogin, showAuthModal } from '@/sheep/hooks/useModal';

  const userStore = sheep.$store('user');
  const nickname = ref('');
  const phase = ref('loading');
  const error = ref('');
  let accountId;
  let originalNickname = '';
  let session = 0;
  let loadedSession = -1;
  let awaitingReadback = false;

  // 旧会话或已离开页面的请求不能修改当前表单、弹出成功提示或跳转。
  onUnload(() => { session++; });
  watch(() => userStore.isLogin, (loggedIn) => {
    session++;
    phase.value = 'loading';
    error.value = '';
    if (loggedIn) loadProfile();
  });

  onLoad(() => {
    if (userStore.isLogin) {
      loadProfile();
    } else {
      openAccountLogin({ url: '/pages/user/info' });
    }
  });

  async function loadProfile() {
    if (phase.value === 'syncing') return;
    const currentSession = session;
    const verifying = awaitingReadback && loadedSession === session;
    phase.value = verifying ? 'syncing' : 'loading';
    error.value = '';
    const profile = await userStore.getInfo({ force: verifying }).catch(() => null);
    if (session !== currentSession) return;
    if (!profile) {
      phase.value = verifying ? 'sync-error' : 'load-error';
      if (verifying) error.value = '昵称已提交，暂时无法读取最新资料';
      return;
    }
    const sameAccount = loadedSession === session || (profile.id != null && profile.id === accountId);
    const keepDraft = sameAccount && nickname.value !== originalNickname;
    const checkNickname = sameAccount && awaitingReadback;
    originalNickname = profile.nickname || '';
    accountId = profile.id;
    loadedSession = session;
    awaitingReadback = false;
    if (!keepDraft) nickname.value = originalNickname;
    phase.value = 'editing';
    if (checkNickname) {
      if (profile.nickname === nickname.value.trim()) returnToAccount();
      else error.value = '服务器上的昵称与本次修改不一致，请检查后重新保存';
    }
  }

  async function saveNickname() {
    if (phase.value !== 'editing') return;
    const value = nickname.value.trim();
    if (!value) {
      error.value = '请输入昵称';
      return;
    }
    if (value === userStore.userInfo.nickname) return;
    const currentSession = session;
    phase.value = 'saving';
    error.value = '';
    const result = await UserApi.updateUser({ nickname: value }).catch(() => null);
    if (session !== currentSession) return;
    if (result?.code !== 0) {
      error.value = result?.msg || '昵称保存失败，请重试';
      phase.value = 'editing';
      return;
    }
    awaitingReadback = true;
    await loadProfile();
  }

  function returnToAccount() {
    const pages = getCurrentPages();
    const onReturn = () => uni.showToast({ title: '昵称已保存', icon: 'success' });
    if (pages[pages.length - 2]?.route === 'pages/index/user') {
      uni.navigateBack({ success: onReturn });
    } else {
      uni.switchTab({ url: '/pages/index/user', success: onReturn });
    }
  }
</script>

<style lang="scss" scoped>
  .panel {
    padding: 0 28rpx;
    background: var(--ui-BG);
    border-radius: 12rpx;
  }

  .status {
    padding: 32rpx 28rpx;
    color: var(--ui-TC-1);
  }

  .field {
    min-height: 96rpx;
    display: flex;
    align-items: center;
    font-size: 28rpx;
  }

  .field + .field {
    border-top: 1px solid var(--ui-Line);
  }

  .label {
    width: 140rpx;
  }

  .input {
    flex: 1;
    min-width: 0;
    font-size: inherit;
  }

  .error {
    margin-top: 16rpx;
    color: #b42318;
    font-size: 26rpx;
  }

  .action {
    margin-top: 32rpx;
    line-height: 88rpx;
    border-radius: 12rpx;
    background: var(--ui-BG-Main, #1677ff);
    color: #fff;
    font-size: 30rpx;
  }

  .action[disabled] {
    background: var(--ui-BG-3);
    color: var(--ui-TC-1);
  }
</style>
