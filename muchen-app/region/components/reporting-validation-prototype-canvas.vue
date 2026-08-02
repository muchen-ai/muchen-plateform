<template>
  <view class="reporting-validation-prototype-canvas">
    <image
      class="reporting-validation-prototype-canvas__image"
      src="/static/region/reporting-validation-prototype-36.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view class="reporting-validation-prototype-canvas__screenreader" aria-live="polite">
      <text>指标填报</text>
      <text>校验失败</text>
      <text>请输入本期数值</text>
      <text>请选择统计周期</text>
      <text>请选择数据来源</text>
      <text>使用已填写示例</text>
    </view>
    <view
      class="reporting-validation-prototype-canvas__hit reporting-validation-prototype-canvas__hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="reporting-validation-prototype-canvas__copy">返回</text></view>
    <view
      class="reporting-validation-prototype-canvas__hit reporting-validation-prototype-canvas__hit--draft"
      aria-label="保存草稿"
      role="button"
      tabindex="0"
      @tap="emit('saveDraft')"
      @keydown.enter.prevent="emit('saveDraft')"
      @keydown.space.prevent="emit('saveDraft')"
    ><text class="reporting-validation-prototype-canvas__copy">保存草稿</text></view>
    <view
      class="reporting-validation-prototype-canvas__hit reporting-validation-prototype-canvas__hit--camera"
      aria-label="拍照智能填报"
      role="button"
      tabindex="0"
      @tap="emit('openCamera')"
      @keydown.enter.prevent="emit('openCamera')"
      @keydown.space.prevent="emit('openCamera')"
    ><text class="reporting-validation-prototype-canvas__copy">拍照智能填报</text></view>
    <view
      class="reporting-validation-prototype-canvas__hit reporting-validation-prototype-canvas__hit--example"
      aria-label="使用已填写示例"
      role="button"
      tabindex="0"
      @tap="emit('openCompleted')"
      @keydown.enter.prevent="emit('openCompleted')"
      @keydown.space.prevent="emit('openCompleted')"
    ><text class="reporting-validation-prototype-canvas__copy">使用已填写示例</text></view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['goBack', 'saveDraft', 'openCamera', 'openCompleted']);
</script>

<style lang="scss" scoped>
  .reporting-validation-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    overflow: hidden;
    background: #f8f9fc;
  }

  .reporting-validation-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 283.2356vw;
  }

  .reporting-validation-prototype-canvas__hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .reporting-validation-prototype-canvas__hit--back { top: 2.2%; left: 3%; width: 17%; height: 4.4%; }
  .reporting-validation-prototype-canvas__hit--draft { top: 78.8%; left: 3.2%; width: 37%; height: 4.1%; }
  .reporting-validation-prototype-canvas__hit--camera { top: 78.8%; right: 3.2%; width: 53%; height: 4.1%; }
  .reporting-validation-prototype-canvas__hit--example { top: 89.8%; left: 25%; width: 50%; height: 4.5%; }

  .reporting-validation-prototype-canvas__hit:focus-visible {
    outline: 3rpx solid #276dec;
    outline-offset: -3rpx;
  }

  .reporting-validation-prototype-canvas__copy,
  .reporting-validation-prototype-canvas__screenreader {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    opacity: 0;
    pointer-events: none;
    white-space: nowrap;
  }
</style>
