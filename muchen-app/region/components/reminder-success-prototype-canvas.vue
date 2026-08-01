<template>
  <view class="reminder-success-prototype-canvas">
    <image
      class="reminder-success-prototype-canvas__image"
      src="/static/region/reminder-success-prototype-18.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="reminder-success-prototype-hit reminder-success-prototype-hit--progress"
      aria-label="返回填报进度"
      role="button"
      tabindex="0"
      @tap="emit('backToProgress')"
      @keydown.enter.prevent="emit('backToProgress')"
      @keydown.space.prevent="emit('backToProgress')"
    ><text class="reminder-success-prototype-copy">返回填报进度</text></view>

    <view
      class="reminder-success-prototype-hit reminder-success-prototype-hit--continue"
      aria-label="继续催办其他部门"
      role="button"
      tabindex="0"
      @tap="emit('continueReminder')"
      @keydown.enter.prevent="emit('continueReminder')"
      @keydown.space.prevent="emit('continueReminder')"
    ><text class="reminder-success-prototype-copy">继续催办其他部门</text></view>

    <view class="reminder-success-prototype-screenreader" role="region" aria-label="催办发送成功">
      <text>催办已发送</text>
      <text>通知已发送至相关部门责任人</text>
      <text>覆盖部门</text>
      <text>责任人数</text>
      <text>通知渠道</text>
      <text>发送时间</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['backToProgress', 'continueReminder']);
</script>

<style lang="scss" scoped>
  .reminder-success-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1845;
    background: #f5f7fc;
  }

  .reminder-success-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .reminder-success-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .reminder-success-prototype-hit--progress {
    top: 65.6%;
    left: 10.1%;
    width: 79.8%;
    height: 5.2%;
  }

  .reminder-success-prototype-hit--continue {
    top: 72.1%;
    left: 10.1%;
    width: 79.8%;
    height: 5.2%;
  }

  .reminder-success-prototype-hit:focus-visible {
    outline: 3rpx solid #276dec;
    outline-offset: -3rpx;
  }

  .reminder-success-prototype-copy,
  .reminder-success-prototype-screenreader {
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
