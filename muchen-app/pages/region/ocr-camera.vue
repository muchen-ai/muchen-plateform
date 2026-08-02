<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#020818' }">
    <ocr-capture-prototype-canvas
      v-if="isPrototypeCanvas"
      @go-back="closeCapture"
      @flash-change="toggleFlash"
      @open-album="openAlbum"
      @capture="captureReport"
      @automatic-change="toggleAutomatic"
    />
    <view v-else class="ocr-capture-page">
      <view class="ocr-capture-header">
        <view
          class="ocr-capture-header__close"
          aria-label="关闭拍照识别"
          role="button"
          tabindex="0"
          @tap="closeCapture"
          @keydown.enter.stop.prevent="closeCapture"
          @keydown.space.stop.prevent="closeCapture"
        >
          <uni-icons type="closeempty" size="27" color="#ffffff" />
        </view>
        <text class="ocr-capture-header__title">拍照智能填报</text>
        <view
          class="ocr-capture-header__flash"
          aria-label="闪光灯"
          role="button"
          :aria-pressed="String(captureState.flashEnabled)"
          tabindex="0"
          @tap="toggleFlash"
          @keydown.enter.stop.prevent="toggleFlash"
          @keydown.space.stop.prevent="toggleFlash"
        >
          <uni-icons type="scan" size="38" color="#ffffff" />
        </view>
      </view>

      <view class="ocr-capture-camera-spacer" />

      <view class="ocr-capture-camera-preview" aria-label="统计报表相机预览">
        <image
          class="ocr-capture-camera-preview__source"
          src="/static/regional/ocr-capture-preview.png"
          mode="scaleToFill"
        />
      </view>

      <view class="ocr-capture-guide">
        <text>请将统计报表完整置于框内</text>
      </view>

      <view class="ocr-capture-controls">
        <view class="ocr-capture-ai-hint">
          <view class="ocr-capture-ai-hint__stars" aria-hidden="true">
            <uni-icons type="star-filled" size="28" color="#62d8f5" />
            <uni-icons type="star-filled" size="12" color="#62d8f5" />
            <uni-icons type="star-filled" size="9" color="#62d8f5" />
          </view>
          <text>AI将识别指标名称、数值、同比和统计周期</text>
        </view>

        <view
          class="ocr-capture-side-action ocr-capture-side-action--album"
          aria-label="从相册选择"
          role="button"
          tabindex="0"
          @tap="openAlbum"
          @keydown.enter.stop.prevent="openAlbum"
          @keydown.space.stop.prevent="openAlbum"
        >
          <uni-icons type="image" size="42" color="#b7bbc6" />
          <text>相册</text>
        </view>

        <view
          class="ocr-capture-shutter"
          aria-label="拍照识别"
          role="button"
          tabindex="0"
          @tap="captureReport"
          @keydown.enter.stop.prevent="captureReport"
          @keydown.space.stop.prevent="captureReport"
        >
          <view class="ocr-capture-shutter__core" />
        </view>

        <view
          class="ocr-capture-side-action ocr-capture-side-action--automatic"
          aria-label="自动拍照"
          role="button"
          :aria-pressed="String(captureState.automaticCapture)"
          tabindex="0"
          @tap="toggleAutomatic"
          @keydown.enter.stop.prevent="toggleAutomatic"
          @keydown.space.stop.prevent="toggleAutomatic"
        >
          <uni-icons type="camera" size="42" color="#b7bbc6" />
          <text>{{ captureState.automaticCapture ? '自动' : '手动' }}</text>
        </view>

        <view class="ocr-capture-privacy">
          <uni-icons type="locked" size="27" color="#555b6d" />
          <text>图片仅用于本次数据识别，不会用于模型训练</text>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import {
    createOcrCaptureFixture,
    toggleAutomaticCapture,
    toggleOcrFlash,
  } from '@/region/mock/ocr-capture';
  import OcrCapturePrototypeCanvas from '@/region/components/ocr-capture-prototype-canvas.vue';

  const fixture = Object.freeze(createOcrCaptureFixture());
  const isPrototypeCanvas = ref(false);
  const captureState = ref(fixture);

  const showFeedback = (title) => {
    uni.showToast({ title, icon: 'none' });
  };

  const toggleFlash = () => {
    captureState.value = toggleOcrFlash(captureState.value);
    showFeedback(captureState.value.flashEnabled ? '闪光灯已开启' : '闪光灯已关闭');
  };

  const toggleAutomatic = () => {
    captureState.value = toggleAutomaticCapture(captureState.value);
  };

  const openAlbum = () => showFeedback('已打开相册');
  const captureReport = () => {
    sheep.$router.go('/pages/region/ocr-review', {
      prototypeScene: 'review',
      prototypeVisual: '1',
    });
  };
  const closeCapture = () => sheep.$router.back();

  onLoad((options = {}) => {
    isPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'capture';
  });
</script>

<style lang="scss" scoped>
  .ocr-capture-page {
    position: relative;
    height: 1623rpx;
    overflow: hidden;
    box-sizing: border-box;
    background: #020818;
    color: #fff;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .ocr-capture-header {
    position: relative;
    display: flex;
    height: 118rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    background: #020818;
  }

  .ocr-capture-header__close,
  .ocr-capture-header__flash {
    position: absolute;
    top: 40rpx;
    display: flex;
    width: 39rpx;
    height: 39rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
  }

  .ocr-capture-header__close {
    left: 37rpx;
    border: 3rpx solid #fff;
    border-radius: 50%;
  }

  .ocr-capture-header__flash {
    right: 42rpx;
    top: 39rpx;
  }

  .ocr-capture-header__title {
    font-size: 30rpx;
    font-weight: 650;
    letter-spacing: 1rpx;
    line-height: 44rpx;
  }

  .ocr-capture-camera-spacer,
  .ocr-capture-guide {
    height: 206rpx;
    background: #0a0e19;
  }

  .ocr-capture-camera-preview {
    position: relative;
    z-index: 1;
    height: 568rpx;
    overflow: hidden;
    margin-bottom: -6rpx;
    background: #0a0e19;
  }

  .ocr-capture-camera-preview__source {
    position: absolute;
    top: 0;
    left: 0;
    width: 750rpx;
    height: 568rpx;
  }

  .ocr-capture-guide {
    position: relative;
    z-index: 0;
    display: flex;
    box-sizing: border-box;
    align-items: flex-start;
    justify-content: center;
    padding-top: 45rpx;
    color: #b8bac2;
    font-size: 20rpx;
    font-weight: 400;
    line-height: 35rpx;
  }

  .ocr-capture-controls {
    position: relative;
    height: 531rpx;
    background: #020818;
  }

  .ocr-capture-ai-hint {
    position: absolute;
    top: 32rpx;
    left: 50%;
    display: flex;
    width: max-content;
    align-items: center;
    color: #58cbe9;
    font-size: 18rpx;
    line-height: 34rpx;
    transform: translateX(-50%);
  }

  .ocr-capture-ai-hint__stars {
    position: relative;
    display: flex;
    width: 35rpx;
    height: 33rpx;
    flex: none;
    align-items: center;
    margin-right: 11rpx;
  }

  .ocr-capture-ai-hint__stars :deep(.uni-icons:nth-child(2)) {
    position: absolute;
    top: 0;
    right: 0;
  }

  .ocr-capture-ai-hint__stars :deep(.uni-icons:nth-child(3)) {
    position: absolute;
    top: 10rpx;
    right: -4rpx;
  }

  .ocr-capture-shutter {
    position: absolute;
    top: 151rpx;
    left: 50%;
    display: flex;
    width: 137rpx;
    height: 137rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border: 7rpx solid #d0d3da;
    border-radius: 50%;
    background: #020818;
    transform: translateX(-50%);
  }

  .ocr-capture-shutter__core {
    width: 111rpx;
    height: 111rpx;
    border-radius: 50%;
    background: #fff;
  }

  .ocr-capture-side-action {
    position: absolute;
    top: 187rpx;
    display: flex;
    width: 110rpx;
    flex-direction: column;
    align-items: center;
    color: #b7bbc6;
    font-size: 17rpx;
    line-height: 28rpx;
  }

  .ocr-capture-side-action text {
    margin-top: 7rpx;
  }

  .ocr-capture-side-action--album {
    left: 103rpx;
  }

  .ocr-capture-side-action--automatic {
    left: 537rpx;
  }

  .ocr-capture-privacy {
    position: absolute;
    right: 0;
    bottom: 22rpx;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #555b6d;
    font-size: 14rpx;
    line-height: 32rpx;
  }

  .ocr-capture-privacy text {
    margin-left: 10rpx;
  }
</style>
