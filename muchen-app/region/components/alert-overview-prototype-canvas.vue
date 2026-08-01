<template>
  <view class="alert-overview-prototype-canvas">
    <image
      class="alert-overview-prototype-canvas__image"
      src="/static/region/alert-overview-prototype-19.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="alert-overview-prototype-hit alert-overview-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="alert-overview-prototype-copy">返回</text></view>

    <view
      class="alert-overview-prototype-hit alert-overview-prototype-hit--urgent"
      aria-label="紧急 1"
      role="button"
      tabindex="0"
      @tap="emit('selectUrgent')"
      @keydown.enter.prevent="emit('selectUrgent')"
      @keydown.space.prevent="emit('selectUrgent')"
    ><text class="alert-overview-prototype-copy">紧急 1</text></view>

    <view
      class="alert-overview-prototype-hit alert-overview-prototype-hit--first-alert"
      aria-label="查看并处置固定资产投资增长率连续回落"
      role="button"
      tabindex="0"
      @tap="emit('openFirstAlert')"
      @keydown.enter.prevent="emit('openFirstAlert')"
      @keydown.space.prevent="emit('openFirstAlert')"
    ><text class="alert-overview-prototype-copy">查看并处置固定资产投资增长率连续回落</text></view>

    <view class="alert-overview-prototype-screenreader" role="region" aria-label="数据预警总览">
      <text>数据预警</text>
      <text>AI历史异常分析与风险处置</text>
      <text>固定资产投资增长率连续回落</text>
      <text>12345热点诉求连续三日上升</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back', 'selectUrgent', 'openFirstAlert']);
</script>

<style lang="scss" scoped>
  .alert-overview-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 2120;
    background: #fafbff;
  }

  .alert-overview-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 248.5346vw;
  }

  .alert-overview-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .alert-overview-prototype-hit--back {
    top: 1.2%;
    left: 3.5%;
    width: 10%;
    height: 4.8%;
  }

  .alert-overview-prototype-hit--urgent {
    top: 26.1%;
    left: 28%;
    width: 21%;
    height: 4.5%;
  }

  .alert-overview-prototype-hit--first-alert {
    top: 37.5%;
    left: 3.4%;
    width: 93.2%;
    height: 17%;
  }

  .alert-overview-prototype-hit:focus-visible {
    outline: 3rpx solid #276dec;
    outline-offset: -3rpx;
  }

  .alert-overview-prototype-copy,
  .alert-overview-prototype-screenreader {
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
