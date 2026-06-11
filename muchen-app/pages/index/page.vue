<template>
  <s-layout title="自定义页面" navbar="normal" onShareAppMessage showLeftButton>
    <view class="custom-page ss-p-24">
      <view class="title">自定义页面</view>
      <view class="desc">这里是通用底座预留页面，可在后续业务模块中替换为配置驱动内容。</view>
    </view>
  </s-layout>
</template>

<script setup>
</script>

<style lang="scss" scoped>
  .custom-page {
    min-height: 100vh;
    background: #f6f7f9;
  }

  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: #1f2937;
  }

  .desc {
    margin-top: 16rpx;
    font-size: 28rpx;
    color: #6b7280;
    line-height: 1.7;
  }
</style>
