<template>
  <su-popup :show="authType !== ''" round="10" @close="authType && closeAuthModal()">
    <view class="login-wrap">
      <button class="ss-reset-button cancel-auth" @tap="closeAuthModal">取消</button>
      <view v-if="readingProtocol" class="protocol-reader">
        <view class="head-box"><text class="head-title">{{ readingProtocol }}</text></view>
        <scroll-view scroll-y class="protocol-body">{{ loginAgreements[readingProtocol] }}</scroll-view>
        <button @tap="readingProtocol = ''">返回登录</button>
      </view>
      <view v-show="!readingProtocol">
        <!-- 1. 账号密码登录 accountLogin -->
        <account-login
          v-if="authType === 'accountLogin'"
          :agreeStatus="state.protocol"
          @onConfirm="onConfirm"
          @success="finishLogin"
        />

        <!-- 2. 短信登录  smsLogin -->
        <sms-login
          v-if="authType === 'smsLogin'"
          :agreeStatus="state.protocol"
          @onConfirm="onConfirm"
          @success="finishLogin"
        />

        <!-- 3. 忘记密码 resetPassword-->
        <reset-password v-if="authType === 'resetPassword'" />

        <!-- 4. 绑定手机号 changeMobile -->
        <change-mobile v-if="authType === 'changeMobile'" />

        <!-- 5. 修改密码 changePassword-->
        <changePassword v-if="authType === 'changePassword'" />

        <!-- 6. 微信小程序授权 -->
        <mp-authorization v-if="authType === 'mpAuthorization'" />

        <!-- 7. 第三方登录 -->
        <view
          v-if="['accountLogin', 'smsLogin'].includes(authType)"
          class="auto-login-box ss-flex ss-flex-col ss-row-center ss-col-center"
        >
          <!-- 7.1 微信小程序的快捷登录 -->
          <view v-if="sheep.$platform.name === 'WechatMiniProgram'" class="ss-flex register-box">
            <view class="register-title">还没有账号?</view>
            <button
              class="ss-reset-button login-btn"
              :key="modalStore.authSession"
              :data-session="modalStore.authSession"
              :disabled="modalStore.authSubmitting"
              :open-type="state.protocol === true ? 'getPhoneNumber' : ''"
              @tap="state.protocol !== true && requireAgreement()"
              @getphonenumber="getPhoneNumber"
            >
              快捷登录
            </button>
            <view class="circle" />
          </view>

          <!-- 7.2 微信的公众号、App、小程序的登录，基于 openid + code -->
          <button
            v-if="['WechatOfficialAccount', 'WechatMiniProgram'].includes(sheep.$platform.name)"
            @tap="requireAgreement() && submitLogin(wechatLogin)"
            :disabled="modalStore.authSubmitting"
            class="ss-reset-button auto-login-btn"
          >
            <text class="auto-login-text">微信</text>
          </button>

        </view>

        <!-- 用户协议的勾选 -->
        <view
          v-if="['accountLogin', 'smsLogin'].includes(authType)"
          class="agreement-box ss-flex ss-flex-col ss-col-center"
          :class="{ shake: currentProtocol }"
        >
          <view class="agreement-text ss-flex ss-col-center">
            <checkbox-group @change="state.protocol = $event.detail.value.includes('agree')">
              <label class="ss-flex ss-col-center">
                <checkbox value="agree" :checked="state.protocol === true" :color="appStore.primaryColor || '#2367b5'" />
                <text>我已阅读并同意</text>
              </label>
            </checkbox-group>
            <text class="tcp-text" @tap="onProtocol('用户协议')">《用户协议》</text>
            <text>和</text>
            <text class="tcp-text" @tap="onProtocol('隐私政策')">《隐私政策》</text>
          </view>
        </view>
      </view>
      <view class="safe-box" />
    </view>
  </su-popup>
</template>

<script setup>
  import { computed, reactive, ref, watch } from 'vue';
  import sheep from '@/sheep';
  import accountLogin from './components/account-login.vue';
  import smsLogin from './components/sms-login.vue';
  import resetPassword from './components/reset-password.vue';
  import changeMobile from './components/change-mobile.vue';
  import changePassword from './components/change-password.vue';
  import mpAuthorization from './components/mp-authorization.vue';
  import { closeAuthModal, isCurrentAuthSession, showAuthModal, submitLogin } from '@/sheep/hooks/useModal';

  const modalStore = sheep.$store('modal');
  const appStore = sheep.$store('app');
  const loginAgreements = computed(() => appStore.documents);
  const props = defineProps({ ownerPage: String });
  const page = props.ownerPage || getCurrentPages().slice(-1)[0]?.route || '';
  const authType = computed(() => modalStore.authPage === page ? modalStore.auth : '');

  const state = reactive({
    protocol: null, // null表示未选择，true表示同意，false表示拒绝
  });

  const currentProtocol = ref(false);
  const readingProtocol = ref('');
  watch(authType, (type) => {
    if (!type) {
      state.protocol = null;
      readingProtocol.value = '';
    }
  });

  // 查看协议
  function onProtocol(title) {
    if (loginAgreements.value[title]) {
      readingProtocol.value = title;
      return;
    }
    uni.showModal({
      title,
      content: '当前应用尚未提供协议正文。',
      showCancel: false,
      confirmText: '返回登录',
    });
  }

  // 点击登录 / 注册事件
  function onConfirm(e) {
    currentProtocol.value = e;
    setTimeout(() => {
      currentProtocol.value = false;
    }, 1000);
  }

  function requireAgreement() {
    if (state.protocol !== true) {
      onConfirm(true);
      sheep.$helper.toast('请先同意用户协议和隐私政策');
      return false;
    }
    return true;
  }

  function finishLogin() {
    const destination = modalStore.authDestination;
    closeAuthModal();
    if (destination) {
      sheep.$router.go(destination.url, {}, { redirect: destination.redirect });
    }
  }

  async function wechatLogin(session, phone) {
    const provider = sheep.$platform.useProvider('wechat');
    const loggedIn = phone
      ? await provider.mobileLogin(phone, session)
      : await provider.startLogin(session);
    if (!loggedIn || !isCurrentAuthSession(session)) return;

    // #ifdef MP-WEIXIN
    if (!phone && !modalStore.authDestination) {
      const profile = await sheep.$store('user').getInfo().catch(() => null);
      if (!isCurrentAuthSession(session)) return;
      if (profile && (!profile.avatar || !profile.nickname)) {
        showAuthModal('mpAuthorization');
        return;
      }
    }
    // #endif
    finishLogin();
  }

  function getPhoneNumber(e) {
    if (!isCurrentAuthSession(Number(e.currentTarget.dataset.session)) || !requireAgreement()) return;
    if (e.detail.errMsg !== 'getPhoneNumber:ok') {
      sheep.$helper.toast('快捷登录失败');
      return;
    }
    return submitLogin((session) => wechatLogin(session, e.detail));
  }
</script>

<style lang="scss" scoped>
  @import './index.scss';

  .login-wrap {
    position: relative;
  }

  .cancel-auth {
    position: absolute;
    top: 20rpx;
    right: 16rpx;
    min-width: 88rpx;
    min-height: 88rpx;
    font-size: 28rpx;
    color: #475467;
  }

  .protocol-body {
    max-height: 50vh;
    margin: 24rpx 0;
    white-space: pre-wrap;
  }

  .shake {
    animation: shake 0.05s linear 4 alternate;
  }

  @keyframes shake {
    from {
      transform: translateX(-10rpx);
    }
    to {
      transform: translateX(10rpx);
    }
  }

  .register-box {
    position: relative;
    justify-content: center;
    .register-btn {
      color: #999999;
      font-size: 30rpx;
      font-weight: 500;
    }
    .register-title {
      color: #999999;
      font-size: 30rpx;
      font-weight: 400;
      margin-right: 24rpx;
    }
    .or-title {
      margin: 0 16rpx;
      color: #999999;
      font-size: 30rpx;
      font-weight: 400;
    }
    .login-btn {
      color: var(--login-accent);
      font-size: 30rpx;
      font-weight: 500;
    }
    .circle {
      position: absolute;
      right: 0rpx;
      top: 18rpx;
      width: 8rpx;
      height: 8rpx;
      border-radius: 8rpx;
      background: var(--login-accent);
    }
  }
  .safe-box {
    height: calc(constant(safe-area-inset-bottom) / 5 * 3);
    height: calc(env(safe-area-inset-bottom) / 5 * 3);
  }

  .tcp-text {
    color: var(--login-accent);
  }

  .agreement-text {
    color: $dark-9;
  }

  .auto-login-text {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--login-accent);
  }
  
</style>
