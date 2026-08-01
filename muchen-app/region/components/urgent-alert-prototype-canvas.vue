<template>
  <view class="urgent-alert-prototype-canvas">
    <image class="urgent-alert-prototype-canvas__image" src="/static/region/urgent-alert-prototype-20.png" mode="scaleToFill" aria-hidden="true" />
    <view class="urgent-alert-prototype-hit urgent-alert-prototype-hit--back" aria-label="返回" role="button" tabindex="0" @tap="emit('back')" @keydown.enter.prevent="emit('back')" @keydown.space.prevent="emit('back')"><text class="urgent-alert-prototype-copy">返回</text></view>
    <view class="urgent-alert-prototype-hit urgent-alert-prototype-hit--high" aria-label="较高 5" role="button" tabindex="0" @tap="emit('selectHigh')" @keydown.enter.prevent="emit('selectHigh')" @keydown.space.prevent="emit('selectHigh')"><text class="urgent-alert-prototype-copy">较高 5</text></view>
    <view class="urgent-alert-prototype-hit urgent-alert-prototype-hit--first" aria-label="查看并处置固定资产投资增长率连续回落" role="button" tabindex="0" @tap="emit('openFirstAlert')" @keydown.enter.prevent="emit('openFirstAlert')" @keydown.space.prevent="emit('openFirstAlert')"><text class="urgent-alert-prototype-copy">查看并处置固定资产投资增长率连续回落</text></view>
    <view class="urgent-alert-prototype-screenreader" role="region" aria-label="紧急预警筛选"><text>数据预警</text><text>已筛选“紧急”预警，共1条</text><text>固定资产投资增长率连续回落</text></view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back', 'selectHigh', 'openFirstAlert']);
</script>

<style lang="scss" scoped>
  .urgent-alert-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #fafbff; }
  .urgent-alert-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .urgent-alert-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .urgent-alert-prototype-hit--back { top: 1.2%; left: 3.5%; width: 10%; height: 5.6%; }
  .urgent-alert-prototype-hit--high { top: 29.7%; left: 48%; width: 22%; height: 4.6%; }
  .urgent-alert-prototype-hit--first { top: 42%; left: 3.4%; width: 93.2%; height: 20%; }
  .urgent-alert-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .urgent-alert-prototype-copy, .urgent-alert-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
