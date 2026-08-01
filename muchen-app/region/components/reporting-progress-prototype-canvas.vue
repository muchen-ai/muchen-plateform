<template>
  <view class="reporting-progress-prototype-canvas">
    <image
      class="reporting-progress-prototype-canvas__image"
      src="/static/region/reporting-progress-prototype-13.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="reporting-progress-prototype-hit reporting-progress-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="reporting-progress-prototype-copy">返回</text></view>

    <view
      class="reporting-progress-prototype-hit reporting-progress-prototype-hit--filter"
      aria-label="筛选部门"
      role="button"
      tabindex="0"
      @tap="emit('filter')"
      @keydown.enter.prevent="emit('filter')"
      @keydown.space.prevent="emit('filter')"
    ><text class="reporting-progress-prototype-copy">筛选部门</text></view>

    <view
      class="reporting-progress-prototype-hit reporting-progress-prototype-hit--finance"
      aria-label="查看市财政局填报详情"
      role="button"
      tabindex="0"
      @tap="emit('openFinance')"
      @keydown.enter.prevent="emit('openFinance')"
      @keydown.space.prevent="emit('openFinance')"
    ><text class="reporting-progress-prototype-copy">查看市财政局填报详情</text></view>

    <view
      class="reporting-progress-prototype-hit reporting-progress-prototype-hit--reminder"
      aria-label="批量催办"
      role="button"
      tabindex="0"
      @tap="emit('openReminder')"
      @keydown.enter.prevent="emit('openReminder')"
      @keydown.space.prevent="emit('openReminder')"
    ><text class="reporting-progress-prototype-copy">批量催办</text></view>

    <view
      class="reporting-progress-prototype-hit reporting-progress-prototype-hit--reports"
      aria-label="查看我的填报"
      role="button"
      tabindex="0"
      @tap="emit('openReports')"
      @keydown.enter.prevent="emit('openReports')"
      @keydown.space.prevent="emit('openReports')"
    ><text class="reporting-progress-prototype-copy">查看我的填报</text></view>

    <view class="reporting-progress-prototype-screenreader" role="region" aria-label="填报进度">
      <text>2026年7月重点指标上报，总体完成率76%。</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back', 'filter', 'openFinance', 'openReminder', 'openReports']);
</script>

<style lang="scss" scoped>
  .reporting-progress-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1845;
    background: #ffffff;
  }

  .reporting-progress-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .reporting-progress-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .reporting-progress-prototype-hit--back {
    top: 1.1%;
    left: 2.8%;
    width: 12%;
    height: 5.6%;
  }

  .reporting-progress-prototype-hit--filter {
    top: 32.5%;
    right: 3.2%;
    width: 15%;
    height: 4.6%;
  }

  .reporting-progress-prototype-hit--finance {
    top: 56%;
    left: 3%;
    width: 94%;
    height: 11%;
  }

  .reporting-progress-prototype-hit--reminder {
    top: 90.5%;
    left: 4%;
    width: 42%;
    height: 5.2%;
  }

  .reporting-progress-prototype-hit--reports {
    top: 90.5%;
    right: 4%;
    width: 48%;
    height: 5.2%;
  }

  .reporting-progress-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .reporting-progress-prototype-copy,
  .reporting-progress-prototype-screenreader {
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
