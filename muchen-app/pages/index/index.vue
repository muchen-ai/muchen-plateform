<!-- 首页，支持通用装修 -->
<template>
  <s-layout
    title="首页"
    :navbar="Object.keys(template.navigationBar || {}).length ? 'custom' : 'normal'"
    tabbar="/pages/index/index"
    :bgStyle="builtIn ? { color: 'var(--ui-BG)' } : template.page"
    :navbarStyle="template.navigationBar"
    onShareAppMessage
  >
    <view v-if="builtIn" class="s-root-page">
      <view class="s-root-header home-brand">
        <image
          class="brand-logo"
          :src="brandLogo && brandLogo !== failedLogo ? brandLogo : '/static/logo.png'"
          mode="aspectFit"
          aria-hidden="true"
          @error="failedLogo = brandLogo"
        />
        <view class="s-root-title" role="heading" aria-level="1">{{ appStore.info.name }}</view>
      </view>
      <view v-if="feedbackEnabled" class="home-action">
        <s-primary-button @activate="sheep.$router.go('/pages/feedback/create')">提交反馈</s-primary-button>
      </view>
      <view class="s-root-list">
        <s-menu-row title="个人资料" icon="person" @select="sheep.$router.go('/pages/user/info')" />
        <s-menu-row title="系统设置" icon="gear" @select="sheep.$router.go('/pages/public/setting')" />
      </view>
    </view>
    <template v-else>
      <s-block
        v-for="(item, index) in template.components"
        :key="index"
        :styles="item.property.style"
      >
        <s-block-item :type="item.id" :data="item.property" :styles="item.property.style" />
      </s-block>
    </template>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad, onShow, onUnload, onPullDownRefresh } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { feedbackEnabled } from '@/sheep/config';
  import $share from '@/sheep/platform/share';

  const appStore = sheep.$store('app');
  const brandLogo = computed(() => sheep.$url.cdn(appStore.info.logo));
  const failedLogo = ref('');
  const template = computed(() => appStore.activeTemplate.home);
  const builtIn = computed(() => Object.keys(template.value).length === 0);
  let previewId = null;

  // #ifdef H5
  const adminOrigin = (import.meta.env.MUCHEN_ADMIN_ORIGIN || '').replace(/\/$/, '');
  function receivePreview(event) {
    if (event.origin !== adminOrigin || event.source !== window.opener) return;
    if (event.data?.type === 'muchen:preview' && event.data.template) {
      appStore.preview(event.data.template);
    }
  }
  // #endif

  onLoad((options) => {
    // #ifdef H5
    if (options.preview === '1' && window.opener && /^https?:\/\/[^/]+$/.test(adminOrigin)) {
      window.addEventListener('message', receivePreview);
      window.opener.postMessage({ type: 'muchen:preview-ready' }, adminOrigin);
    }
    // #endif
    // #ifdef MP
    if (options.scene) {
      Object.assign(options, sheep.$router.queryToParams(sheep.$router.decodeParam(options.scene)));
    }
    // #endif
    handleOptions(options);
  });

  onUnload(() => {
    // #ifdef H5
    window.removeEventListener('message', receivePreview);
    // #endif
    appStore.preview(null);
  });

  function handleOptions(options) {
    // 预览模板
    if (options.templateId) {
      previewId = options.templateId;
      appStore.init(previewId);
    }

    // 解析分享信息
    if (options.spm) {
      $share.decryptSpm(options.spm);
    }

    // 进入指定页面(完整页面路径)
    if (options.page) {
      const path = options.page.startsWith('/') ? options.page : sheep.$router.decodeParam(options.page);
      if (path.startsWith('/pages/')) sheep.$router.go(path);
    }
  }

  onShow(async () => {
    handleOptions(appStore.takeParamsForTabbar());
    // #ifdef APP-PLUS
    // ios首次授权网络，需要重新加载一次应用初始化
    // 可能需要考虑上uni.onNetworkStatusChange，uni.offNetworkStatusChange组合拳以及主动主动唤起权限申请
    // 一开始放app.vue，感觉负载太重，搬到这里来了。
    // 如果你的首页不是这个页面，需要把代码搬过去。
    if (sheep.$platform.os === 'ios') {
      if (await sheep.$platform.checkNetwork()) {
        await appStore.init(previewId);
      }
    }
    // #endif
  });

  onPullDownRefresh(async () => {
    try {
      const refreshed = await appStore.init(previewId).catch(() => false);
      if (refreshed === false) {
        uni.showToast({ title: '首页刷新失败，请重试', icon: 'none' });
      }
    } finally {
      uni.stopPullDownRefresh();
    }
  });
</script>

<style lang="scss" scoped>
  .home-action {
    margin-bottom: 32rpx;
  }

  .home-brand {
    display: flex;
    align-items: center;
  }

  .brand-logo {
    flex: none;
    width: 48px;
    height: 48px;
    margin-right: 14px;
  }
</style>
