<template>
  <view class="alert-receipt-prototype-canvas">
    <image
      class="alert-receipt-prototype-canvas__image"
      src="/static/region/alert-receipt-prototype-22.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="alert-receipt-prototype-hit alert-receipt-prototype-hit--alerts"
      aria-label="返回预警列表"
      role="button"
      tabindex="0"
      @tap="emit('backToAlerts')"
      @keydown.enter.prevent="emit('backToAlerts')"
      @keydown.space.prevent="emit('backToAlerts')"
    >
      <text class="alert-receipt-prototype-copy">返回预警列表</text>
    </view>
    <view
      class="alert-receipt-prototype-hit alert-receipt-prototype-hit--assistant"
      aria-label="继续问 AI"
      role="button"
      tabindex="0"
      @tap="emit('continueAi')"
      @keydown.enter.prevent="emit('continueAi')"
      @keydown.space.prevent="emit('continueAi')"
    >
      <text class="alert-receipt-prototype-copy">继续问 AI</text>
    </view>

    <view class="alert-receipt-prototype-screenreader" role="region" aria-label="预警处置回执">
      <text>已发起处置</text>
      <text>预警已转交市发展改革委跟踪处理</text>
      <text>预警指标</text>
      <text>固定资产投资增长率</text>
      <text>责任部门</text>
      <text>市发展改革委</text>
      <text>反馈时限</text>
      <text>3个工作日</text>
      <text>当前状态</text>
      <text>处理中</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['backToAlerts', 'continueAi']);
</script>

<style lang="scss" scoped>
  .alert-receipt-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1845;
    background: #f6f8ff;
  }

  .alert-receipt-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .alert-receipt-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .alert-receipt-prototype-hit--alerts {
    top: 77.9%;
    left: 4.2%;
    width: 91.6%;
    height: 5.8%;
  }

  .alert-receipt-prototype-hit--assistant {
    top: 84.5%;
    left: 4.2%;
    width: 91.6%;
    height: 5.8%;
  }

  .alert-receipt-prototype-hit:focus-visible {
    outline: 3rpx solid #276dec;
    outline-offset: -3rpx;
  }

  .alert-receipt-prototype-copy,
  .alert-receipt-prototype-screenreader {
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
