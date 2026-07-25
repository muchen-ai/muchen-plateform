<template>
  <view class="region-detail-topbar">
    <view v-if="showBack" class="region-detail-topbar__back" @tap="goBack">
      <uni-icons type="left" size="20" color="#ffffff" />
    </view>
    <view v-else-if="showBrand" class="region-detail-topbar__brand">
      <image class="region-detail-topbar__logo" src="/static/logo.png" mode="aspectFit" />
      <text>区域智能问数</text>
    </view>
    <text class="region-detail-topbar__title">{{ title }}</text>
    <view class="region-detail-topbar__right">
      <slot name="right" />
    </view>
  </view>
</template>

<script setup>
  import sheep from '@/sheep';

  defineProps({
    title: {
      type: String,
      required: true,
    },
    showBack: {
      type: Boolean,
      default: true,
    },
    showBrand: {
      type: Boolean,
      default: false,
    },
  });

  const goBack = () => sheep.$router.back();
</script>

<style lang="scss" scoped>
  .region-detail-topbar {
    position: relative;
    z-index: 20;
    display: flex;
    height: 92rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    padding: env(safe-area-inset-top) 20rpx 0;
    background: linear-gradient(112deg, #062756 0%, #072f6b 100%);
    color: #fff;
  }

  .region-detail-topbar__back,
  .region-detail-topbar__right,
  .region-detail-topbar__brand {
    position: absolute;
    top: env(safe-area-inset-top);
    display: flex;
    width: 68rpx;
    height: 92rpx;
    align-items: center;
    justify-content: center;
  }

  .region-detail-topbar__back {
    left: 6rpx;
  }

  .region-detail-topbar__right {
    right: 10rpx;
    width: auto;
  }

  .region-detail-topbar__brand {
    left: 18rpx;
    width: auto;
    gap: 7rpx;
    color: #fff;
    font-size: 19rpx;
    font-weight: 650;
  }

  .region-detail-topbar__logo {
    width: 38rpx;
    height: 38rpx;
  }

  .region-detail-topbar__title {
    color: #fff;
    font-size: 27rpx;
    font-weight: 700;
  }
</style>
