<template>
  <s-layout class="prototype-page-scaffold" :bgStyle="{ background: '#f3f6fb' }">
    <region-detail-topbar :title="title" :show-back="showBack" />
    <view class="prototype-page-scaffold__content region-page">
      <slot>
        <view class="prototype-page-scaffold__pending">页面按原型逐页建设中</view>
      </slot>
    </view>
  </s-layout>
</template>

<script setup>
  import RegionDetailTopbar from './region-detail-topbar.vue';

  defineProps({
    title: {
      type: String,
      required: true,
    },
    showBack: {
      type: Boolean,
      default: true,
    },
  });
</script>

<style lang="scss" scoped>
  .prototype-page-scaffold {
    background: var(--prototype-page-background, #f3f6fb);
  }

  .prototype-page-scaffold__content {
    min-height: calc(100vh - 92rpx);
  }

  .prototype-page-scaffold__pending {
    display: flex;
    min-height: 52vh;
    align-items: center;
    justify-content: center;
    color: #8898aa;
    font-size: 24rpx;
  }
</style>
