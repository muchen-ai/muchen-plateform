<template>
  <view class="report-reminder-validation-prototype-canvas">
    <image
      class="report-reminder-validation-prototype-canvas__image"
      src="/static/region/report-reminder-validation-prototype-17.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="report-reminder-validation-prototype-hit report-reminder-validation-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="report-reminder-validation-prototype-copy">返回</text></view>

    <view
      class="report-reminder-validation-prototype-hit report-reminder-validation-prototype-hit--in-app"
      aria-label="选择通知渠道站内消息"
      aria-checked="false"
      role="checkbox"
      tabindex="0"
      @tap="emit('toggleChannel', 'in-app')"
      @keydown.enter.prevent="emit('toggleChannel', 'in-app')"
      @keydown.space.prevent="emit('toggleChannel', 'in-app')"
    ><text class="report-reminder-validation-prototype-copy">选择通知渠道站内消息</text></view>

    <view
      class="report-reminder-validation-prototype-hit report-reminder-validation-prototype-hit--sms"
      aria-label="选择通知渠道短信通知"
      aria-checked="false"
      role="checkbox"
      tabindex="0"
      @tap="emit('toggleChannel', 'sms')"
      @keydown.enter.prevent="emit('toggleChannel', 'sms')"
      @keydown.space.prevent="emit('toggleChannel', 'sms')"
    ><text class="report-reminder-validation-prototype-copy">选择通知渠道短信通知</text></view>

    <view
      class="report-reminder-validation-prototype-hit report-reminder-validation-prototype-hit--confirm"
      aria-label="确认发送催办"
      role="button"
      tabindex="0"
      @tap="emit('confirm')"
      @keydown.enter.prevent="emit('confirm')"
      @keydown.space.prevent="emit('confirm')"
    ><text class="report-reminder-validation-prototype-copy">确认发送催办</text></view>

    <view
      class="report-reminder-validation-prototype-hit report-reminder-validation-prototype-hit--restore"
      aria-label="恢复已选择渠道"
      role="button"
      tabindex="0"
      @tap="emit('restoreChannels')"
      @keydown.enter.prevent="emit('restoreChannels')"
      @keydown.space.prevent="emit('restoreChannels')"
    ><text class="report-reminder-validation-prototype-copy">恢复已选择渠道</text></view>

    <view class="report-reminder-validation-prototype-screenreader" role="region" aria-label="催办确认校验提示">
      <text>发送催办</text>
      <text>请至少选择一种通知方式</text>
      <text>催办对象</text>
      <text>通知渠道</text>
      <text>催办内容预览</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back', 'toggleChannel', 'confirm', 'restoreChannels']);
</script>

<style lang="scss" scoped>
  .report-reminder-validation-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1845;
    background: #ffffff;
  }

  .report-reminder-validation-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .report-reminder-validation-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .report-reminder-validation-prototype-hit--back {
    top: 1%;
    left: 3.7%;
    width: 10.6%;
    height: 5.6%;
  }

  .report-reminder-validation-prototype-hit--in-app,
  .report-reminder-validation-prototype-hit--sms {
    top: 41.4%;
    width: 43.5%;
    height: 7.2%;
  }

  .report-reminder-validation-prototype-hit--in-app { left: 6.6%; }
  .report-reminder-validation-prototype-hit--sms { right: 6.6%; }

  .report-reminder-validation-prototype-hit--confirm {
    top: 77.6%;
    left: 3.1%;
    width: 93.8%;
    height: 5.6%;
  }

  .report-reminder-validation-prototype-hit--restore {
    top: 84.3%;
    left: 27%;
    width: 46%;
    height: 4.5%;
  }

  .report-reminder-validation-prototype-hit:focus-visible {
    outline: 3rpx solid #276dec;
    outline-offset: -3rpx;
  }

  .report-reminder-validation-prototype-copy,
  .report-reminder-validation-prototype-screenreader {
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
