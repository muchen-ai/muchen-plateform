<template>
  <view class="ocr-review-prototype-canvas">
    <image
      class="ocr-review-prototype-canvas__image"
      src="/static/region/ocr-review-prototype-39.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="ocr-review-prototype-hit ocr-review-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="ocr-review-prototype-copy">返回</text></view>

    <view
      v-for="field in editableFields"
      :key="field.key"
      class="ocr-review-prototype-hit ocr-review-prototype-hit--edit"
      :style="field.style"
      :aria-label="`编辑${field.label}`"
      role="button"
      tabindex="0"
      @tap="emit('startEditing', field.key)"
      @keydown.enter.prevent="emit('startEditing', field.key)"
      @keydown.space.prevent="emit('startEditing', field.key)"
    ><text class="ocr-review-prototype-copy">编辑{{ field.label }}</text></view>

    <view
      class="ocr-review-prototype-hit ocr-review-prototype-hit--retake"
      aria-label="重新拍摄"
      role="button"
      tabindex="0"
      @tap="emit('retake')"
      @keydown.enter.prevent="emit('retake')"
      @keydown.space.prevent="emit('retake')"
    ><text class="ocr-review-prototype-copy">重新拍摄</text></view>

    <view
      class="ocr-review-prototype-hit ocr-review-prototype-hit--confirm"
      aria-label="人工确认字段"
      role="button"
      tabindex="0"
      @tap="emit('confirmFields')"
      @keydown.enter.prevent="emit('confirmFields')"
      @keydown.space.prevent="emit('confirmFields')"
    ><text class="ocr-review-prototype-copy">人工确认字段</text></view>

    <view class="ocr-review-prototype-screenreader" role="region" aria-label="OCR识别校对">
      <text>识别校对</text>
      <text>需核对1项</text>
      <text>已识别4个字段</text>
      <text>工业投资完成额</text>
      <text>同比增速</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['goBack', 'startEditing', 'retake', 'confirmFields']);

  const editableFields = Object.freeze([
    Object.freeze({ key: 'indicator', label: '指标名称', style: 'top: 46.4%;' }),
    Object.freeze({ key: 'currentValue', label: '本期数值', style: 'top: 54%;' }),
    Object.freeze({ key: 'yearOnYear', label: '同比增速', style: 'top: 61.6%;' }),
    Object.freeze({ key: 'period', label: '统计周期', style: 'top: 69.2%;' }),
  ]);
</script>

<style lang="scss" scoped>
  .ocr-review-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #f8f9fc; }
  .ocr-review-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .ocr-review-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .ocr-review-prototype-hit--back { top: 0; left: 0; width: 17%; height: 8%; }
  .ocr-review-prototype-hit--edit { right: 0; width: 14%; height: 7.6%; }
  .ocr-review-prototype-hit--retake { top: 83.5%; left: 2%; width: 38%; height: 7%; }
  .ocr-review-prototype-hit--confirm { top: 83.5%; right: 2%; width: 58%; height: 7%; }
  .ocr-review-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .ocr-review-prototype-copy, .ocr-review-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
