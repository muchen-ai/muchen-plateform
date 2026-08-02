<template>
  <view class="policy-detail-prototype-canvas">
    <image
      class="policy-detail-prototype-canvas__image"
      src="/static/region/policy-detail-prototype-29.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="policy-detail-prototype-hit policy-detail-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="policy-detail-prototype-copy">返回</text></view>
    <view
      class="policy-detail-prototype-hit policy-detail-prototype-hit--return"
      aria-label="返回回答"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="policy-detail-prototype-copy">返回回答</text></view>

    <view class="policy-detail-prototype-screenreader" role="region" aria-label="政策原文详情">
      <text>政策原文</text>
      <text>知识库来源详情</text>
      <text>白银市政务数据共享管理办法（2026年修订）</text>
      <text>命中段落</text>
      <text>关联段落</text>
      <text>第18条</text>
      <text>第21条</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['goBack']);
</script>

<style lang="scss" scoped>
  .policy-detail-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #fafbff; }
  .policy-detail-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .policy-detail-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .policy-detail-prototype-hit--back { top: 0; left: 0; width: 15%; height: 8%; }
  .policy-detail-prototype-hit--return { top: 75.5%; left: 3%; width: 94%; height: 6%; }
  .policy-detail-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .policy-detail-prototype-copy, .policy-detail-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
