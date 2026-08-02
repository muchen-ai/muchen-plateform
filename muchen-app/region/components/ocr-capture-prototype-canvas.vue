<template>
  <view class="ocr-capture-prototype-canvas">
    <image
      class="ocr-capture-prototype-canvas__image"
      src="/static/region/ocr-capture-prototype-38.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="ocr-capture-prototype-hit ocr-capture-prototype-hit--close"
      aria-label="关闭拍照识别"
      data-key-action="ocr-close"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="ocr-capture-prototype-copy">关闭拍照识别</text></view>

    <view
      class="ocr-capture-prototype-hit ocr-capture-prototype-hit--flash"
      aria-label="闪光灯"
      data-key-action="ocr-flash"
      role="button"
      tabindex="0"
      :aria-pressed="String(flashEnabled)"
      @tap="changeFlash"
      @keydown.enter.prevent="changeFlash"
      @keydown.space.prevent="changeFlash"
    ><text class="ocr-capture-prototype-copy">闪光灯</text></view>

    <view
      class="ocr-capture-prototype-hit ocr-capture-prototype-hit--album"
      aria-label="从相册选择"
      data-key-action="ocr-album"
      role="button"
      tabindex="0"
      @tap="emit('openAlbum')"
      @keydown.enter.prevent="emit('openAlbum')"
      @keydown.space.prevent="emit('openAlbum')"
    ><text class="ocr-capture-prototype-copy">从相册选择</text></view>

    <view
      class="ocr-capture-prototype-hit ocr-capture-prototype-hit--capture"
      aria-label="拍照识别"
      data-key-action="ocr-capture"
      role="button"
      tabindex="0"
      @tap="emit('capture')"
      @keydown.enter.prevent="emit('capture')"
      @keydown.space.prevent="emit('capture')"
    ><text class="ocr-capture-prototype-copy">拍照识别</text></view>

    <view
      class="ocr-capture-prototype-hit ocr-capture-prototype-hit--automatic"
      aria-label="自动拍照"
      data-key-action="ocr-automatic"
      role="button"
      tabindex="0"
      :aria-pressed="String(automaticCapture)"
      @tap="changeAutomatic"
      @keydown.enter.prevent="changeAutomatic"
      @keydown.space.prevent="changeAutomatic"
    ><text class="ocr-capture-prototype-copy">自动拍照</text></view>

    <view class="ocr-capture-prototype-screenreader" role="region" aria-label="OCR拍照识别">
      <text>拍照智能填报</text>
      <text>请将统计报表完整置于框内</text>
      <text>AI将识别指标名称、数值、同比和统计周期</text>
      <text>{{ automaticCapture ? '自动' : '手动' }}</text>
      <text>图片仅用于本次数据识别，不会用于模型训练</text>
    </view>
  </view>
</template>

<script setup>
  import { ref } from 'vue';

  const emit = defineEmits(['goBack', 'flashChange', 'openAlbum', 'capture', 'automaticChange']);
  const flashEnabled = ref(false);
  const automaticCapture = ref(true);

  const changeFlash = () => {
    flashEnabled.value = !flashEnabled.value;
    emit('flashChange');
  };

  const changeAutomatic = () => {
    automaticCapture.value = !automaticCapture.value;
    emit('automaticChange');
  };
</script>

<style lang="scss" scoped>
  .ocr-capture-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    overflow: hidden;
    aspect-ratio: 853 / 1845;
    background: #020818;
  }

  .ocr-capture-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .ocr-capture-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .ocr-capture-prototype-hit--close { top: 0.9%; left: 2%; width: 14%; height: 7%; }
  .ocr-capture-prototype-hit--flash { top: 0.9%; right: 2%; width: 14%; height: 7%; }
  .ocr-capture-prototype-hit--album { top: 73%; left: 11%; width: 19%; height: 13%; }
  .ocr-capture-prototype-hit--capture { top: 73%; left: 39%; width: 22%; height: 14%; }
  .ocr-capture-prototype-hit--automatic { top: 73%; right: 11%; width: 19%; height: 13%; }

  .ocr-capture-prototype-hit:focus-visible {
    outline: 3rpx solid #5fe2ff;
    outline-offset: -3rpx;
  }

  .ocr-capture-prototype-copy,
  .ocr-capture-prototype-screenreader {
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
