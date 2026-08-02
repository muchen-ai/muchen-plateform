<template>
  <view class="ocr-backfilled-reporting-form-prototype-canvas">
    <image
      class="ocr-backfilled-reporting-form-prototype-canvas__image"
      src="/static/region/ocr-backfilled-reporting-form-prototype-41.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view class="ocr-backfilled-reporting-form-prototype-canvas__screenreader" aria-live="polite">
      <text>校验通过</text>
      <text>以下内容由OCR识别回填，请核对后提交</text>
      <text>85640</text>
      <text>8.4</text>
      <text>2026年上半年</text>
      <text>工业投资统计月报</text>
      <text>工业投资统计月报.jpg</text>
      <text>1.8MB · OCR原始图片</text>
      <text>格式校验通过：数值、周期、来源均已填写</text>
    </view>

    <view
      class="ocr-backfilled-reporting-form-prototype-canvas__hit ocr-backfilled-reporting-form-prototype-canvas__hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    />
    <view
      class="ocr-backfilled-reporting-form-prototype-canvas__hit ocr-backfilled-reporting-form-prototype-canvas__hit--draft"
      aria-label="保存草稿"
      role="button"
      tabindex="0"
      @tap="emit('saveDraft')"
      @keydown.enter.prevent="emit('saveDraft')"
      @keydown.space.prevent="emit('saveDraft')"
    />
    <view
      class="ocr-backfilled-reporting-form-prototype-canvas__hit ocr-backfilled-reporting-form-prototype-canvas__hit--camera"
      aria-label="拍照智能填报"
      role="button"
      tabindex="0"
      @tap="emit('openCamera')"
      @keydown.enter.prevent="emit('openCamera')"
      @keydown.space.prevent="emit('openCamera')"
    />
    <view
      class="ocr-backfilled-reporting-form-prototype-canvas__hit ocr-backfilled-reporting-form-prototype-canvas__hit--submit"
      aria-label="提交审核"
      role="button"
      tabindex="0"
      @tap="emit('openSuccess')"
      @keydown.enter.prevent="emit('openSuccess')"
      @keydown.space.prevent="emit('openSuccess')"
    />
  </view>
</template>

<script setup>
  const emit = defineEmits(['goBack', 'saveDraft', 'openCamera', 'openSuccess']);
</script>

<style lang="scss" scoped>
  .ocr-backfilled-reporting-form-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    overflow: hidden;
    background: #f8f9fc;
  }

  .ocr-backfilled-reporting-form-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 284.0563vw;
  }

  .ocr-backfilled-reporting-form-prototype-canvas__screenreader {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
  }

  .ocr-backfilled-reporting-form-prototype-canvas__hit {
    position: absolute;
    box-sizing: border-box;
    border: 0;
    background: transparent;
    opacity: 0;
  }

  .ocr-backfilled-reporting-form-prototype-canvas__hit:focus-visible {
    outline: 3px solid #276dec;
    outline-offset: -3px;
    opacity: 0.25;
  }

  .ocr-backfilled-reporting-form-prototype-canvas__hit--back {
    top: 1.8%;
    left: 2.2%;
    width: 17%;
    height: 4.5%;
  }

  .ocr-backfilled-reporting-form-prototype-canvas__hit--draft {
    top: 85.4%;
    left: 3.1%;
    width: 37%;
    height: 4.1%;
  }

  .ocr-backfilled-reporting-form-prototype-canvas__hit--camera {
    top: 85.4%;
    right: 3.1%;
    width: 53.5%;
    height: 4.1%;
  }

  .ocr-backfilled-reporting-form-prototype-canvas__hit--submit {
    top: 90.1%;
    left: 3.1%;
    width: 93.8%;
    height: 4.2%;
  }
</style>
