<!-- 账号密码登录 accountLogin  -->
<template>
  <view>
    <!-- 标题栏 -->
    <view class="head-box ss-m-b-60 ss-flex-col">
      <view class="ss-flex ss-m-b-20">
        <view class="head-title-active head-title-line">账号登录</view>
      </view>
      <view class="head-subtitle">请使用区域智能问数账号登录</view>
    </view>

    <!-- 表单项 -->
    <uni-forms
      ref="accountLoginRef"
      v-model="state.model"
      :rules="state.rules"
      validateTrigger="bind"
      labelWidth="140"
      labelAlign="center"
    >
      <uni-forms-item name="userName" label="账号">
        <uni-easyinput placeholder="请输入账号" v-model="state.model.userName" :inputBorder="false">
        </uni-easyinput>
      </uni-forms-item>

      <uni-forms-item name="password" label="密码">
        <uni-easyinput
          type="password"
          placeholder="请输入密码"
          v-model="state.model.password"
          :inputBorder="false"
        >
          <template v-slot:right>
            <button class="ss-reset-button login-btn-start" @tap="accountLoginSubmit">登录</button>
          </template>
        </uni-easyinput>
      </uni-forms-item>
    </uni-forms>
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
  });

  // 账号登录
  async function accountLoginSubmit() {
    // 表单验证
    const validate = await unref(accountLoginRef)
      .validate()
      .catch((error) => {
        console.log('error: ', error);
      });
    if (!validate) return;

    // 提交数据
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
  }
</script>

<style lang="scss" scoped>
  @import '../index.scss';
</style>
