<template>
  <view class="empty-reporting-form-prototype-canvas">
    <image
      class="empty-reporting-form-prototype-canvas__image"
      src="/static/region/empty-reporting-form-prototype-35.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view class="empty-reporting-form-prototype-canvas__sr-only" aria-live="polite">
      <text>指标填报</text>
      <text>工业投资完成额</text>
      <text>待填报</text>
      <text>本期数据</text>
      <text>补充说明</text>
      <text>上传来源附件</text>
    </view>
    <view
      class="empty-reporting-form-prototype-canvas__hit empty-reporting-form-prototype-canvas__hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="empty-reporting-form-prototype-canvas__copy">返回</text></view>
    <view
      class="empty-reporting-form-prototype-canvas__hit empty-reporting-form-prototype-canvas__hit--draft"
      aria-label="保存草稿"
      role="button"
      tabindex="0"
      @tap="emit('saveDraft')"
      @keydown.enter.prevent="emit('saveDraft')"
      @keydown.space.prevent="emit('saveDraft')"
    ><text class="empty-reporting-form-prototype-canvas__copy">保存草稿</text></view>
    <view
      class="empty-reporting-form-prototype-canvas__hit empty-reporting-form-prototype-canvas__hit--camera"
      aria-label="拍照智能填报"
      role="button"
      tabindex="0"
      @tap="emit('openCamera')"
      @keydown.enter.prevent="emit('openCamera')"
      @keydown.space.prevent="emit('openCamera')"
    ><text class="empty-reporting-form-prototype-canvas__copy">拍照智能填报</text></view>
    <view
      class="empty-reporting-form-prototype-canvas__hit empty-reporting-form-prototype-canvas__hit--submit"
      aria-label="提交审核"
      role="button"
      tabindex="0"
      @tap="emit('openValidation')"
      @keydown.enter.prevent="emit('openValidation')"
      @keydown.space.prevent="emit('openValidation')"
    ><text class="empty-reporting-form-prototype-canvas__copy">提交审核</text></view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['goBack', 'saveDraft', 'openCamera', 'openValidation']);
</script>

<style lang="scss" scoped>
  .empty-reporting-form-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    overflow: hidden;
    background: #f8f9fc;
  }

  .empty-reporting-form-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 258.0305vw;
  }

  .empty-reporting-form-prototype-canvas__hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    outline: 0;
  }

  .empty-reporting-form-prototype-canvas__hit--back {
    top: 2.5%;
    left: 3%;
    width: 17%;
    height: 4.8%;
  }

  .empty-reporting-form-prototype-canvas__hit--draft {
    top: 83.2%;
    left: 3.2%;
    width: 37%;
    height: 4.5%;
  }

  .empty-reporting-form-prototype-canvas__hit--camera {
    top: 83.2%;
    right: 3.2%;
    width: 53%;
    height: 4.5%;
  }

  .empty-reporting-form-prototype-canvas__hit--submit {
    top: 88.4%;
    left: 3.2%;
    width: 93.6%;
    height: 5%;
  }

  .empty-reporting-form-prototype-canvas__hit:focus-visible {
    outline: 3rpx solid #276dec;
    outline-offset: -3rpx;
    opacity: 1;
  }

  .empty-reporting-form-prototype-canvas__sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .empty-reporting-form-prototype-canvas__copy {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
