import $store from '@/sheep/store';
import $helper from '@/sheep/helper';
import dayjs from 'dayjs';
import { ref } from 'vue';
import test from '@/sheep/helper/test.js';
import AuthUtil from '@/sheep/api/member/auth';

// 打开授权弹框
export function showAuthModal(type = 'smsLogin', destination, page = getCurrentPages().slice(-1)[0]?.route || '') {
  const modal = $store('modal');
  if (destination || modal.authPage !== page) {
    modal.authDestination = destination || null;
  }
  modal.authSession++;
  modal.authSubmitting = false;
  modal.authPage = page;
  modal.auth = type;
}

// 冷启动 switchTab 成功时，目标页面可能仍在挂载。
export function openAccountLogin(destination) {
  const page = 'pages/index/user';
  uni.switchTab({
    url: '/' + page,
    success: () => {
      if (!$store('user').isLogin) showAuthModal('smsLogin', destination, page);
    },
  });
}

// 关闭授权弹框
export function closeAuthModal() {
  const modal = $store('modal');
  modal.$patch({
    auth: '',
    authPage: '',
    authDestination: null,
    authSubmitting: false,
    authSession: modal.authSession + 1,
  });
}

export function isCurrentAuthSession(session) {
  return session === undefined || $store('modal').authSession === session;
}

export async function submitLogin(action) {
  const modal = $store('modal');
  if (!modal.auth || modal.authSubmitting) return;
  const session = modal.authSession;
  modal.authSubmitting = true;
  try {
    await action(session);
  } finally {
    if (isCurrentAuthSession(session)) modal.authSubmitting = false;
  }
}

// 打开分享弹框
export function showShareModal() {
  $store('modal').$patch((state) => {
    state.share = true;
  });
}

// 关闭分享弹框
export function closeShareModal() {
  $store('modal').$patch((state) => {
    state.share = false;
  });
}

// 打开快捷菜单
export function showMenuTools() {
  $store('modal').$patch((state) => {
    state.menu = true;
  });
}

// 关闭快捷菜单
export function closeMenuTools() {
  $store('modal').$patch((state) => {
    state.menu = false;
  });
}

// 发送短信验证码  60秒
export function getSmsCode(event, mobile) {
  const modalStore = $store('modal');
  const lastSendTimer = modalStore.lastTimer[event];
  if (typeof lastSendTimer === 'undefined') {
    $helper.toast('短信发送事件错误');
    return;
  }

  const duration = dayjs().unix() - lastSendTimer;
  const canSend = duration >= 60;
  if (!canSend) {
    $helper.toast('请稍后再试');
    return;
  }
  // 只有 mobile 非空时才校验。因为部分场景（修改密码），不需要输入手机
  if (mobile && !test.mobile(mobile)) {
    $helper.toast('手机号码格式不正确');
    return;
  }

  // 发送验证码 + 更新上次发送验证码时间
  let scene = -1;
  switch (event) {
    case 'resetPassword':
      scene = 4;
      break;
    case 'changePassword':
      scene = 3;
      break;
    case 'changeMobile':
      scene = 2;
      break;
    case 'smsLogin':
      scene = 1;
      break;
  }
  return AuthUtil.sendSmsCode(mobile, scene).then((res) => {
    if (res?.code === 0) {
      modalStore.$patch((state) => {
        state.lastTimer[event] = dayjs().unix();
      });
    }
  });
}

// 获取短信验证码倒计时 -- 60秒
export function getSmsTimer(event, mobile = '') {
  const modalStore = $store('modal');
  const lastSendTimer = modalStore.lastTimer[event];

  if (typeof lastSendTimer === 'undefined') {
    $helper.toast('短信发送事件错误');
    return;
  }

  const duration = ref(dayjs().unix() - lastSendTimer - 60);
  const canSend = duration.value >= 0;

  if (canSend) {
    return '获取验证码';
  }

  if (!canSend) {
    setTimeout(() => {
      duration.value++;
    }, 1000);
    return -duration.value.toString() + ' 秒';
  }
}

// 记录广告弹框历史
export function saveAdvHistory(adv) {
  const modal = $store('modal');

  modal.$patch((state) => {
    if (!state.advHistory.includes(adv.imgUrl)) {
      state.advHistory.push(adv.imgUrl);
    }
  });
}
