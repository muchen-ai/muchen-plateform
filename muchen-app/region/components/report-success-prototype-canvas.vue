<template>
  <view class="report-success-prototype-canvas">
    <image
      class="report-success-prototype-canvas__image"
      src="/static/region/report-success-prototype-42.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="report-success-prototype-hit report-success-prototype-hit--task-status"
      aria-label="查看任务状态"
      data-key-action="report-success-task-status"
      role="button"
      tabindex="0"
      @tap="emit('openTaskStatus')"
      @keydown.enter.prevent="emit('openTaskStatus')"
      @keydown.space.prevent="emit('openTaskStatus')"
    ><text class="report-success-prototype-copy">查看任务状态</text></view>

    <view class="report-success-prototype-screenreader" role="region" aria-label="提交成功回执">
      <view role="heading" aria-level="1">提交成功</view>
      <text>指标数据已进入部门审核流程</text>
      <text>指标</text><text>工业投资完成额</text>
      <text>统计周期</text><text>2026年上半年</text>
      <text>本期数值</text><text>85,640 万元</text>
      <text>同比增速</text><text>8.4%</text>
      <text>数据来源</text><text>工业投资统计月报</text>
      <text>来源附件</text><text>工业投资统计月报.jpg</text>
      <text>提交时间</text><text>2026-07-27 11:08</text>
      <text>数据员提交</text>
      <text>部门审核</text>
      <text>归集入库</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['openTaskStatus']);
</script>

<style lang="scss" scoped>
  .report-success-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1845;
    background: #f7f9fd;
  }

  .report-success-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .report-success-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .report-success-prototype-hit--task-status {
    top: 84.7%;
    left: 9.9%;
    width: 80.2%;
    height: 5.1%;
  }

  .report-success-prototype-hit:focus-visible {
    outline: 3rpx solid #276dec;
    outline-offset: -3rpx;
  }

  .report-success-prototype-copy,
  .report-success-prototype-screenreader {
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
