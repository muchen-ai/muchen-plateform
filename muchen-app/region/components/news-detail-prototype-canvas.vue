<template>
  <view class="news-detail-prototype-canvas">
    <image
      class="news-detail-prototype-canvas__image"
      src="/static/region/news-detail-prototype-11.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="news-detail-prototype-hit"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="news-detail-prototype-copy">返回</text></view>

    <view class="news-detail-prototype-screenreader" role="region" aria-label="资讯详情">
      <text>市委常委会会议强调：全力以赴稳增长扩投资，推动经济高质量发展。</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back']);
</script>

<style lang="scss" scoped>
  .news-detail-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 2000;
    background: #ffffff;
  }

  .news-detail-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 234.4666vw;
  }

  .news-detail-prototype-hit {
    position: absolute;
    z-index: 1;
    top: 1.2%;
    left: 2.8%;
    display: block;
    width: 11%;
    height: 5.5%;
    box-sizing: border-box;
    outline: 0;
  }

  .news-detail-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .news-detail-prototype-copy,
  .news-detail-prototype-screenreader {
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
