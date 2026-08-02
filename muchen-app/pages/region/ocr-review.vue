<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f8f9fc' }">
    <ocr-review-prototype-canvas
      v-if="isReviewPrototypeCanvas"
      @go-back="goBack"
      @start-editing="startPrototypeFieldEditing"
      @retake="retake"
      @confirm-fields="confirmPrototypeFields"
    />
    <corrected-ocr-review-prototype-canvas
      v-else-if="isCorrectedPrototypeCanvas"
      @go-back="goBack"
      @retake="retake"
      @confirm-backfill="confirmAndBackfill"
    />
    <view
      v-else-if="prototypeScene === 'review' || prototypeScene === 'corrected'"
      :class="['ocr-review-page', { 'ocr-review-page--corrected': prototypeScene === 'corrected' }]"
    >
      <view class="ocr-review-header">
        <view
          class="ocr-review-header__back"
          aria-label="返回"
          role="button"
          tabindex="0"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="back" size="36" color="#10233f" />
        </view>
        <view class="ocr-review-header__copy">
          <text class="ocr-review-header__title">识别校对</text>
          <text class="ocr-review-header__subtitle">核对后回填正式表单</text>
        </view>
        <text
          :class="[
            'ocr-review-header__tag',
            { 'ocr-review-header__tag--corrected': prototypeScene === 'corrected' },
          ]"
        >
          {{ prototypeScene === 'corrected' ? '已校验' : '需核对1项' }}
        </text>
      </view>

      <view class="ocr-review-content">
        <view class="ocr-review-document">
          <image
            class="ocr-review-document__image"
            src="/static/regional/ocr-demo-report.png"
            mode="scaleToFill"
          />
          <view
            v-for="overlay in fixture.overlays"
            :key="overlay.key"
            class="ocr-review-document__overlay"
            :style="{
              left: `${overlay.left}%`,
              top: `${overlay.top}%`,
              width: `${overlay.width}%`,
              height: `${overlay.height}%`,
            }"
          >
            <text class="ocr-review-document__overlay-label">{{ overlay.label }}</text>
          </view>
        </view>

        <view class="ocr-review-summary">
          <uni-icons type="staff" size="42" color="#286ce9" />
          <view class="ocr-review-summary__copy">
            <text class="ocr-review-summary__title">已识别4个字段</text>
            <text class="ocr-review-summary__hint">
              整体置信度 {{ fixture.summary.overallConfidence }}%
            </text>
          </view>
          <text v-if="prototypeScene === 'corrected'" class="ocr-review-summary__low">
            人工校验完成
          </text>
          <text v-else class="ocr-review-summary__low">1项低置信度</text>
        </view>

        <view class="ocr-review-fields">
          <view
            v-for="field in fixture.fields"
            :key="field.key"
            :class="['ocr-review-field', { 'ocr-review-field--warning': field.lowConfidence }]"
          >
            <view class="ocr-review-field__copy">
              <text class="ocr-review-field__label">{{ field.label }}</text>
              <input
                class="ocr-review-field__input"
                :aria-label="field.label"
                :focus="focusedFieldKey === field.key"
                :value="values[field.key]"
                @input="updateValue(field.key, $event)"
              />
            </view>
            <text
              :class="[
                'ocr-review-field__confidence',
                { 'ocr-review-field__confidence--warning': field.lowConfidence },
                { 'ocr-review-field__confidence--confirmed': field.manuallyConfirmed },
              ]"
            >
              {{ field.manuallyConfirmed ? '已人工确认' : `${field.confidence}%` }}
            </text>
            <view
              class="ocr-review-field__edit"
              :aria-label="`编辑${field.label}`"
              role="button"
              tabindex="0"
              @tap="focusField(field.key)"
              @keydown.enter.prevent="focusField(field.key)"
              @keydown.space.prevent="focusField(field.key)"
            >
              <uni-icons
                type="compose"
                size="31"
                :color="field.lowConfidence ? '#ef743a' : '#10233f'"
              />
            </view>
          </view>
        </view>

        <view v-if="prototypeScene === 'review'" class="ocr-review-warning">
          <uni-icons type="info-filled" size="31" color="#b76529" />
          <text>“同比增速”识别置信度较低，请对照原图核验。</text>
        </view>
        <view v-else class="ocr-review-success">
          <uni-icons type="checkbox-filled" size="31" color="#55b59f" />
          <text>低置信度字段已人工确认，整体校验通过</text>
        </view>

        <view class="ocr-review-actions">
          <view
            class="ocr-review-action ocr-review-action--retake"
            aria-label="重新拍摄"
            role="button"
            tabindex="0"
            @tap="retake"
            @keydown.enter.prevent="retake"
            @keydown.space.prevent="retake"
          >
            <uni-icons type="camera" size="29" color="#4d5b71" />
            <text>重新拍摄</text>
          </view>
          <view
            class="ocr-review-action ocr-review-action--confirm"
            :aria-label="prototypeScene === 'corrected' ? '确认并回填' : '人工确认字段'"
            role="button"
            tabindex="0"
            @tap="handlePrimaryAction"
            @keydown.enter.prevent="handlePrimaryAction"
            @keydown.space.prevent="handlePrimaryAction"
          >
            <text>{{ prototypeScene === 'corrected' ? '确认并回填' : '人工确认字段' }}</text>
            <view class="ocr-review-action__checks">
              <uni-icons type="checkmarkempty" size="26" color="#ffffff" />
              <uni-icons type="checkmarkempty" size="26" color="#ffffff" />
            </view>
          </view>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, nextTick, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import OcrReviewPrototypeCanvas from '@/region/components/ocr-review-prototype-canvas.vue';
  import CorrectedOcrReviewPrototypeCanvas from '@/region/components/corrected-ocr-review-prototype-canvas.vue';
  import {
    createCorrectedOcrReviewFixture,
    createOcrReviewFixture,
  } from '@/region/mock/ocr-review';

  const reviewFixture = createOcrReviewFixture();
  const correctedFixture = createCorrectedOcrReviewFixture();

  const prototypeScene = ref('review');
  const isReviewPrototypeCanvas = ref(false);
  const isCorrectedPrototypeCanvas = ref(false);
  const fixture = computed(() =>
    prototypeScene.value === 'corrected' ? correctedFixture : reviewFixture,
  );
  const focusedFieldKey = ref('');
  const values = ref(
    Object.freeze(
      Object.fromEntries(reviewFixture.fields.map((field) => [field.key, field.value])),
    ),
  );

  const updateValue = (key, event) => {
    values.value = Object.freeze({
      ...values.value,
      [key]: event.detail.value,
    });
  };

  const focusField = (key) => {
    focusedFieldKey.value = '';
    nextTick(() => {
      focusedFieldKey.value = key;
    });
  };

  const confirmFields = () => {
    prototypeScene.value = 'corrected';
    uni.showToast({ title: '字段已确认', icon: 'none' });
  };

  const confirmPrototypeFields = () => {
    prototypeScene.value = 'corrected';
    isReviewPrototypeCanvas.value = false;
    uni.showToast({ title: '字段已确认', icon: 'none' });
  };

  const confirmAndBackfill = () => {
    uni.showToast({ title: '已回填正式表单', icon: 'none' });
  };

  const handlePrimaryAction = () => {
    if (prototypeScene.value === 'corrected') {
      confirmAndBackfill();
      return;
    }

    confirmFields();
  };

  const retake = () => {
    sheep.$router.go('/pages/region/ocr-camera', {
      prototypeScene: 'capture',
      prototypeVisual: '1',
    });
  };

  const startPrototypeFieldEditing = (key) => {
    isReviewPrototypeCanvas.value = false;
    nextTick(() => focusField(key));
  };

  const goBack = () => sheep.$router.back();

  onLoad((options) => {
    prototypeScene.value = options?.prototypeScene || 'review';
    const isPrototypeVisual = options?.prototypeVisual === '1';
    isReviewPrototypeCanvas.value =
      isPrototypeVisual && options?.prototypeScene === 'review';
    isCorrectedPrototypeCanvas.value =
      isPrototypeVisual && options?.prototypeScene === 'corrected';
  });
</script>

<style lang="scss" scoped>
  .ocr-review-page {
    min-height: 1622rpx;
    box-sizing: border-box;
    background: #f8f9fc;
    color: #10233f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .ocr-review-header {
    position: relative;
    display: flex;
    height: 118rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e3e7ed;
    background: #fff;
  }

  .ocr-review-header__back {
    position: absolute;
    left: 24rpx;
    display: flex;
    width: 58rpx;
    height: 64rpx;
    align-items: center;
  }

  .ocr-review-header__copy {
    display: flex;
    flex-direction: column;
    align-items: center;
    transform: translateX(-12rpx);
  }

  .ocr-review-header__title {
    font-size: 31rpx;
    font-weight: 650;
    letter-spacing: 1rpx;
    line-height: 45rpx;
  }

  .ocr-review-header__subtitle {
    color: #858d99;
    font-size: 19rpx;
    line-height: 28rpx;
  }

  .ocr-review-header__tag {
    position: absolute;
    right: 23rpx;
    display: flex;
    height: 38rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 14rpx;
    border: 2rpx solid #f1d9c6;
    border-radius: 20rpx;
    background: #fff8f2;
    color: #c56f3d;
    font-size: 18rpx;
    font-weight: 600;
  }

  .ocr-review-header__tag--corrected {
    border-color: #cde8df;
    background: #f2fbf8;
    color: #438b7b;
  }

  .ocr-review-content {
    padding: 27rpx 23rpx 26rpx;
  }

  .ocr-review-document {
    position: relative;
    height: 478rpx;
    overflow: hidden;
    border-radius: 22rpx;
    background: #1c2433;
  }

  .ocr-review-document__image {
    width: 100%;
    height: 100%;
  }

  .ocr-review-document__overlay {
    position: absolute;
    z-index: 1;
    box-sizing: border-box;
    border: 4rpx solid #5bd4ef;
    pointer-events: none;
  }

  .ocr-review-document__overlay-label {
    position: absolute;
    top: calc(100% + 12rpx);
    right: -4rpx;
    display: flex;
    height: 32rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 10rpx;
    border-radius: 7rpx;
    background: #62d5ee;
    color: #176a80;
    font-size: 14rpx;
    line-height: 32rpx;
    white-space: nowrap;
  }

  .ocr-review-summary {
    display: flex;
    height: 96rpx;
    box-sizing: border-box;
    align-items: center;
    margin-top: 23rpx;
    padding: 0 21rpx;
    border: 2rpx solid #d6e4f3;
    border-radius: 20rpx;
    background: #f2f7fd;
  }

  .ocr-review-summary__copy {
    display: flex;
    flex: 1;
    flex-direction: column;
    margin-left: 15rpx;
  }

  .ocr-review-summary__title {
    font-size: 20rpx;
    font-weight: 650;
    line-height: 29rpx;
  }

  .ocr-review-summary__hint {
    color: #858d99;
    font-size: 16rpx;
    line-height: 24rpx;
  }

  .ocr-review-summary__low {
    color: #286ce9;
    font-size: 16rpx;
  }

  .ocr-review-fields {
    overflow: hidden;
    margin-top: 24rpx;
    border: 2rpx solid #dce3eb;
    border-radius: 22rpx;
    background: #fff;
  }

  .ocr-review-field {
    display: flex;
    height: 120rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 21rpx;
    border-bottom: 2rpx solid #e1e6ec;
  }

  .ocr-review-field:last-child {
    border-bottom: 0;
  }

  .ocr-review-field--warning {
    background: #fff8f1;
  }

  .ocr-review-field__copy {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
  }

  .ocr-review-field__label {
    color: #8a919d;
    font-size: 16rpx;
    line-height: 25rpx;
  }

  .ocr-review-field__input {
    width: 100%;
    height: 34rpx;
    color: #10233f;
    font-size: 23rpx;
    font-weight: 600;
    line-height: 34rpx;
  }

  .ocr-review-field__confidence {
    margin: 0 17rpx 0 15rpx;
    color: #57ab93;
    font-size: 16rpx;
  }

  .ocr-review-field__confidence--warning {
    color: #e8793a;
  }

  .ocr-review-field__confidence--confirmed {
    color: #55ad98;
  }

  .ocr-review-field__edit {
    display: flex;
    width: 34rpx;
    height: 44rpx;
    align-items: center;
    justify-content: center;
  }

  .ocr-review-warning {
    display: flex;
    height: 75rpx;
    box-sizing: border-box;
    align-items: center;
    margin-top: 24rpx;
    padding: 0 23rpx;
    border: 2rpx solid #efd7b9;
    border-radius: 17rpx;
    background: #fff8ef;
    color: #9d582e;
    font-size: 17rpx;
    gap: 14rpx;
  }

  .ocr-review-success {
    display: flex;
    height: 75rpx;
    box-sizing: border-box;
    align-items: center;
    margin-top: 24rpx;
    padding: 0 23rpx;
    border: 2rpx solid #cce7de;
    border-radius: 17rpx;
    background: #effaf7;
    color: #54ad99;
    font-size: 17rpx;
    gap: 14rpx;
  }

  .ocr-review-page--corrected .ocr-review-success {
    height: 73rpx;
    margin-top: 23rpx;
  }

  .ocr-review-actions {
    display: flex;
    height: 81rpx;
    margin-top: 24rpx;
    gap: 15rpx;
  }

  .ocr-review-action {
    display: flex;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-radius: 12rpx;
    font-size: 20rpx;
    font-weight: 600;
  }

  .ocr-review-action--retake {
    width: 277rpx;
    border: 2rpx solid #cbd6e3;
    background: #fff;
    color: #4d5b71;
    gap: 14rpx;
  }

  .ocr-review-action--confirm {
    flex: 1;
    background: #f47438;
    box-shadow: 0 15rpx 25rpx rgba(239, 105, 48, 0.19);
    color: #fff;
    font-size: 26rpx;
    gap: 12rpx;
  }

  .ocr-review-page--corrected .ocr-review-actions {
    height: 79rpx;
    margin-top: 22rpx;
  }

  .ocr-review-page--corrected .ocr-review-action--confirm {
    background: #eb7239;
    box-shadow: 0 15rpx 25rpx rgba(235, 114, 57, 0.19);
  }

  .ocr-review-action__checks {
    display: flex;
    width: 48rpx;
    transform: translateY(1rpx);
  }

  .ocr-review-action__checks :deep(.uni-icons + .uni-icons) {
    margin-left: -12rpx;
  }
</style>
