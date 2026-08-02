<template>
  <view class="alert-detail-prototype-canvas">
    <image
      class="alert-detail-prototype-canvas__image"
      src="/static/region/alert-detail-prototype-21.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="alert-detail-prototype-hit alert-detail-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    >
      <text class="alert-detail-prototype-copy">返回</text>
    </view>
    <view
      class="alert-detail-prototype-hit alert-detail-prototype-hit--transfer"
      aria-label="转交责任部门"
      role="button"
      tabindex="0"
      @tap="emit('transfer')"
      @keydown.enter.prevent="emit('transfer')"
      @keydown.space.prevent="emit('transfer')"
    >
      <text class="alert-detail-prototype-copy">转交责任部门</text>
    </view>
    <view
      class="alert-detail-prototype-hit alert-detail-prototype-hit--assistant"
      aria-label="继续问 AI"
      role="button"
      tabindex="0"
      @tap="emit('askAssistant')"
      @keydown.enter.prevent="emit('askAssistant')"
      @keydown.space.prevent="emit('askAssistant')"
    >
      <text class="alert-detail-prototype-copy">继续问 AI</text>
    </view>

    <view class="alert-detail-prototype-screenreader" role="region" aria-label="预警详情">
      <text>预警详情</text>
      <text>固定资产投资增长率</text>
      <text>AI原因研判</text>
      <text>建议行动</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back', 'transfer', 'askAssistant']);
</script>

<style lang="scss" scoped>
  .alert-detail-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 2230;
    background: #f8f9fd;
  }

  .alert-detail-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 261.4302vw;
  }

  .alert-detail-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .alert-detail-prototype-hit--back {
    top: 1.2%;
    left: 3.3%;
    width: 11%;
    height: 5.2%;
  }

  .alert-detail-prototype-hit--transfer {
    top: 88.8%;
    left: 4.2%;
    width: 91.6%;
    height: 4.7%;
  }

  .alert-detail-prototype-hit--assistant {
    top: 94.1%;
    left: 4.2%;
    width: 91.6%;
    height: 4.7%;
  }

  .alert-detail-prototype-hit:focus-visible {
    outline: 3rpx solid #276dec;
    outline-offset: -3rpx;
  }

  .alert-detail-prototype-copy,
  .alert-detail-prototype-screenreader {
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
