<template>
  <view class="announcement-detail-prototype-canvas">
    <image
      class="announcement-detail-prototype-canvas__image"
      src="/static/region/announcement-detail-prototype-12.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="announcement-detail-prototype-hit announcement-detail-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="announcement-detail-prototype-copy">返回</text></view>

    <view
      class="announcement-detail-prototype-hit announcement-detail-prototype-hit--tasks"
      aria-label="查看我的任务"
      role="button"
      tabindex="0"
      @tap="emit('openTasks')"
      @keydown.enter.prevent="emit('openTasks')"
      @keydown.space.prevent="emit('openTasks')"
    ><text class="announcement-detail-prototype-copy">查看我的任务</text></view>

    <view class="announcement-detail-prototype-screenreader" role="region" aria-label="公告详情">
      <text>关于做好2026年7月重点指标填报工作的通知</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back', 'openTasks']);
</script>

<style lang="scss" scoped>
  .announcement-detail-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1845;
    background: #ffffff;
  }

  .announcement-detail-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .announcement-detail-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .announcement-detail-prototype-hit--back {
    top: 1.1%;
    left: 2.8%;
    width: 12%;
    height: 5.6%;
  }

  .announcement-detail-prototype-hit--tasks {
    top: 90.3%;
    left: 20%;
    width: 60%;
    height: 5.8%;
  }

  .announcement-detail-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .announcement-detail-prototype-copy,
  .announcement-detail-prototype-screenreader {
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
