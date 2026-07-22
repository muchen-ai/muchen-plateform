<!-- 账号密码登录 accountLogin  -->
<template>
  <view class="regional-auth-page">
    <image
      class="regional-auth-reference-hero"
      src="/static/regional/login-reference-hero.png"
      mode="widthFix"
      aria-label="欢迎使用区域智能问数，数据汇聚 · 智能研判，服务区域决策"
    />

    <view class="regional-auth-form-panel" aria-label="请使用区域智能问数账号登录">
      <view class="regional-auth-tabs" role="tablist">
        <button
          class="ss-reset-button auth-tab auth-tab-active"
          role="tab"
          aria-selected="true"
        >
          登录
          <view class="auth-tab-indicator" />
        </button>
        <button
          class="ss-reset-button auth-tab"
          role="tab"
          aria-selected="false"
          @tap="showRegistrationNotice"
        >
          注册
        </button>
      </view>

      <uni-forms
        ref="accountLoginRef"
        v-model="state.model"
        :rules="state.rules"
        validateTrigger="bind"
        labelPosition="top"
      >
        <uni-forms-item name="userName">
          <uni-easyinput
            v-model="state.model.userName"
            class="regional-auth-input"
            placeholder="请输入用户名"
            prefixIcon="person"
            :clearable="true"
          />
        </uni-forms-item>

        <uni-forms-item name="password">
          <uni-easyinput
            v-model="state.model.password"
            class="regional-auth-input"
            type="password"
            placeholder="请输入密码"
            prefixIcon="locked"
          />
        </uni-forms-item>
      </uni-forms>

      <button
        class="ss-reset-button login-btn-start"
        :disabled="state.submitting"
        @tap="accountLoginSubmit"
      >
        {{ state.submitting ? '登录中…' : '登录' }}
      </button>

      <button class="ss-reset-button registration-entry" @tap="showRegistrationNotice">
        申请注册账号
      </button>
      <view class="registration-note">注册需完成手机号验证并经所属单位审核</view>
    </view>
  </view>
</template>

<script setup>
  import { ref, reactive, unref } from 'vue';
  import sheep from '@/sheep';
  import { userName, loginPassword } from '@/sheep/validate/form';
  import { closeAuthModal } from '@/sheep/hooks/useModal';
  import AuthUtil from '@/sheep/api/member/auth';
  import { relaunchCurrentPageAfterLogin } from '@/region/auth/post-login-navigation';

  const accountLoginRef = ref(null);

  // 数据
  const state = reactive({
    model: {
      userName: '', // 账号
      password: '', // 密码
    },
    rules: {
      userName,
      password: loginPassword,
    },
    submitting: false,
  });

  function showRegistrationNotice() {
    uni.showModal({
      title: '申请注册账号',
      content: '账号注册需完成手机号验证并经所属单位审核，当前请联系系统管理员开通。',
      showCancel: false,
      confirmText: '我知道了',
    });
  }

  // 账号登录
  async function accountLoginSubmit() {
    if (state.submitting) return;

    // 表单验证
    const validate = await unref(accountLoginRef)
      .validate()
      .catch((error) => {
        console.log('error: ', error);
      });
    if (!validate) return;

    state.submitting = true;
    try {
      const { code, data, msg } = await AuthUtil.login(state.model);
      if (code === 0) {
        const loginReady = await sheep.$store('user').loginWithTokens(data);
        if (loginReady) {
          closeAuthModal();
          relaunchCurrentPageAfterLogin();
          return;
        }
        sheep.$helper.toast('当前账号没有领导端访问权限');
        return;
      }
      sheep.$helper.toast(msg || '登录失败');
    } catch (_error) {
      sheep.$helper.toast('登录服务暂时不可用，请稍后重试');
    } finally {
      state.submitting = false;
    }
  }
</script>

<style lang="scss" scoped>
  @import '../index.scss';
</style>
