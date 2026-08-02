<template>
  <view class="corrected-ocr-review-prototype-canvas">
    <image
      class="corrected-ocr-review-prototype-canvas__image"
      src="/static/region/ocr-review-prototype-40.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="corrected-ocr-review-prototype-hit corrected-ocr-review-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="corrected-ocr-review-prototype-copy">返回</text></view>

    <view
      class="corrected-ocr-review-prototype-hit corrected-ocr-review-prototype-hit--retake"
      aria-label="重新拍摄"
      role="button"
      tabindex="0"
      @tap="emit('retake')"
      @keydown.enter.prevent="emit('retake')"
      @keydown.space.prevent="emit('retake')"
    ><text class="corrected-ocr-review-prototype-copy">重新拍摄</text></view>

    <view
      class="corrected-ocr-review-prototype-hit corrected-ocr-review-prototype-hit--confirm"
      aria-label="确认并回填"
      role="button"
      tabindex="0"
      @tap="emit('confirmBackfill')"
      @keydown.enter.prevent="emit('confirmBackfill')"
      @keydown.space.prevent="emit('confirmBackfill')"
    ><text class="corrected-ocr-review-prototype-copy">确认并回填</text></view>

    <view class="corrected-ocr-review-prototype-screenreader" role="region" aria-label="OCR人工修正完成">
      <text>识别校对</text>
      <text>已校验</text>
      <text>人工校验完成</text>
      <text>低置信度字段已人工确认，整体校验通过</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['goBack', 'retake', 'confirmBackfill']);
</script>

<style lang="scss" scoped>
  .corrected-ocr-review-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #f8f9fc; }
  .corrected-ocr-review-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .corrected-ocr-review-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .corrected-ocr-review-prototype-hit--back { top: 0; left: 0; width: 17%; height: 8%; }
  .corrected-ocr-review-prototype-hit--retake { top: 83.5%; left: 2%; width: 38%; height: 7%; }
  .corrected-ocr-review-prototype-hit--confirm { top: 83.5%; right: 2%; width: 58%; height: 7%; }
  .corrected-ocr-review-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .corrected-ocr-review-prototype-copy, .corrected-ocr-review-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
