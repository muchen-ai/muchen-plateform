<!-- 短信登录 - smsLogin  -->
<template>
  <view>
    <!-- 标题栏 -->
    <view class="head-box ss-m-b-60">
      <view class="ss-flex ss-m-b-20">
        <view class="head-title head-title-line head-title-animation">短信登录</view>
        <view class="head-title-active ss-m-r-40" @tap="showAuthModal('accountLogin')">
          账号登录
        </view>
      </view>
      <view class="head-subtitle">未注册的手机号，验证后自动注册账号</view>
    </view>

    <!-- 表单项 -->
    <uni-forms
      ref="smsLoginRef"
      v-model="state.model"
      :rules="state.rules"
      validateTrigger="bind"
      labelWidth="140"
      labelAlign="center"
    >
      <uni-forms-item name="mobile" label="手机号">
        <uni-easyinput
          placeholder="请输入手机号"
          v-model="state.model.mobile"
          :inputBorder="false"
          type="number"
        >
          <template v-slot:right>
            <button
              class="ss-reset-button code-btn code-btn-start"
              :disabled="sending || smsCodeText !== '获取验证码'"
              @tap="checkAgreementAndGetSmsCode"
            >
              {{ sending ? '发送中' : smsCodeText }}
            </button>
          </template>
        </uni-easyinput>
      </uni-forms-item>

      <uni-forms-item name="code" label="验证码">
        <uni-easyinput
          placeholder="请输入验证码"
          v-model="state.model.code"
          :inputBorder="false"
          type="number"
          maxlength="6"
        />
      </uni-forms-item>
    </uni-forms>
    <button
      class="ss-reset-button login-btn-start login-submit"
      :loading="modalStore.authSubmitting"
      :disabled="modalStore.authSubmitting"
      @tap="submitLogin(smsLoginSubmit)"
    >登录</button>
  </view>
</template>

<script setup>
  import { computed, ref, reactive, unref } from 'vue';
  import sheep from '@/sheep';
  import { mobile } from '@/sheep/validate/form';
  import { isCurrentAuthSession, submitLogin, showAuthModal, getSmsCode, getSmsTimer } from '@/sheep/hooks/useModal';
  import AuthUtil from '@/sheep/api/member/auth';

  const smsLoginRef = ref(null);

  const modalStore = sheep.$store('modal');
  const sending = ref(false);
  const smsCodeText = computed(() => getSmsTimer('smsLogin'));
  const emits = defineEmits(['onConfirm', 'success']);

  const props = defineProps({
    agreeStatus: {
      type: [Boolean, null],
      default: null,
    },
  });

  // 数据
  const state = reactive({
    model: {
      mobile: '', // 手机号
      code: '', // 验证码
    },
    rules: {
      code: {
        rules: [
          { required: true, errorMessage: '请输入验证码' },
          { pattern: '^[0-9]{4,6}$', errorMessage: '请输入 4–6 位数字验证码' },
        ],
      },
      mobile,
    },
  });

  // 检查协议并获取验证码
  async function checkAgreementAndGetSmsCode() {
    if (props.agreeStatus !== true) {
      emits('onConfirm', true);
      sheep.$helper.toast('请先同意用户协议和隐私协议');
      return;
    }
    const valid = await smsLoginRef.value.validateField('mobile').catch(() => false);
    if (!valid || sending.value) return;
    sending.value = true;
    try {
      await getSmsCode('smsLogin', state.model.mobile);
    } finally {
      sending.value = false;
    }
  }

  // 短信登录
  async function smsLoginSubmit(session) {
    // 参数校验
    const validate = await unref(smsLoginRef)
      .validate()
      .catch((error) => {
        console.log('error: ', error);
      });
    if (!validate || !isCurrentAuthSession(session)) {
      return;
    }
    // 检查协议状态
    if (props.agreeStatus !== true) {
      emits('onConfirm', true);
      sheep.$helper.toast('请先同意用户协议和隐私协议');
      return;
    }
    // 提交数据
    const result = await AuthUtil.smsLogin(state.model, session);
    if (result?.code === 0 && isCurrentAuthSession(session)) emits('success');
  }
</script>

<style lang="scss" scoped>
  @import '../index.scss';
</style>
