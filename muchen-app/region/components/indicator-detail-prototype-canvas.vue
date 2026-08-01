<template>
  <view class="indicator-detail-prototype-canvas">
    <image
      class="indicator-detail-prototype-canvas__image"
      src="/static/region/indicator-detail-prototype-09.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="indicator-detail-prototype-hit indicator-detail-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="indicator-detail-prototype-copy">返回</text></view>
    <view
      class="indicator-detail-prototype-hit indicator-detail-prototype-hit--range"
      aria-label="切换趋势周期"
      role="button"
      tabindex="0"
      @tap="emit('toggleRange')"
      @keydown.enter.prevent="emit('toggleRange')"
      @keydown.space.prevent="emit('toggleRange')"
    ><text class="indicator-detail-prototype-copy">近6个季度</text></view>
    <view
      class="indicator-detail-prototype-hit indicator-detail-prototype-hit--followup"
      aria-label="追问这个指标"
      role="button"
      tabindex="0"
      @tap="emit('followup')"
      @keydown.enter.prevent="emit('followup')"
      @keydown.space.prevent="emit('followup')"
    ><text class="indicator-detail-prototype-copy">追问这个指标</text></view>

    <view class="indicator-detail-prototype-screenreader" role="region" aria-label="地区生产总值指标详情">
      <text>地区生产总值，1,258.4亿元，趋势分析、全省对比、专业解读和指标口径。</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back', 'toggleRange', 'followup']);
</script>

<style lang="scss" scoped>
  .indicator-detail-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 2516;
    background: #f8f9fc;
  }

  .indicator-detail-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 294.9589vw;
  }

  .indicator-detail-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .indicator-detail-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .indicator-detail-prototype-copy,
  .indicator-detail-prototype-screenreader {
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

  .indicator-detail-prototype-hit--back {
    top: 1.05%;
    left: 2.2%;
    width: 15%;
    height: 4.6%;
  }

  .indicator-detail-prototype-hit--range {
    top: 22.7%;
    right: 3.3%;
    width: 23%;
    height: 3.8%;
  }

  .indicator-detail-prototype-hit--followup {
    top: 76.8%;
    left: 3.1%;
    width: 93.8%;
    height: 4%;
  }
</style>
