<template>
  <view class="report-reminder-prototype-canvas">
    <image
      class="report-reminder-prototype-canvas__image"
      src="/static/region/report-reminder-prototype-16.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="report-reminder-prototype-hit report-reminder-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="report-reminder-prototype-copy">返回</text></view>

    <view
      class="report-reminder-prototype-hit report-reminder-prototype-hit--housing"
      aria-label="选择催办对象市住房城乡建设局"
      aria-checked="true"
      role="checkbox"
      tabindex="0"
      @tap="emit('toggleDepartment', 'housing')"
      @keydown.enter.prevent="emit('toggleDepartment', 'housing')"
      @keydown.space.prevent="emit('toggleDepartment', 'housing')"
    ><text class="report-reminder-prototype-copy">选择催办对象市住房城乡建设局</text></view>

    <view
      class="report-reminder-prototype-hit report-reminder-prototype-hit--agriculture"
      aria-label="选择催办对象市农业农村局"
      aria-checked="true"
      role="checkbox"
      tabindex="0"
      @tap="emit('toggleDepartment', 'agriculture')"
      @keydown.enter.prevent="emit('toggleDepartment', 'agriculture')"
      @keydown.space.prevent="emit('toggleDepartment', 'agriculture')"
    ><text class="report-reminder-prototype-copy">选择催办对象市农业农村局</text></view>

    <view
      class="report-reminder-prototype-hit report-reminder-prototype-hit--environment"
      aria-label="选择催办对象市生态环境局"
      aria-checked="false"
      role="checkbox"
      tabindex="0"
      @tap="emit('toggleDepartment', 'environment')"
      @keydown.enter.prevent="emit('toggleDepartment', 'environment')"
      @keydown.space.prevent="emit('toggleDepartment', 'environment')"
    ><text class="report-reminder-prototype-copy">选择催办对象市生态环境局</text></view>

    <view
      class="report-reminder-prototype-hit report-reminder-prototype-hit--in-app"
      aria-label="选择通知渠道站内消息"
      aria-checked="true"
      role="checkbox"
      tabindex="0"
      @tap="emit('toggleChannel', 'in-app')"
      @keydown.enter.prevent="emit('toggleChannel', 'in-app')"
      @keydown.space.prevent="emit('toggleChannel', 'in-app')"
    ><text class="report-reminder-prototype-copy">选择通知渠道站内消息</text></view>

    <view
      class="report-reminder-prototype-hit report-reminder-prototype-hit--sms"
      aria-label="选择通知渠道短信通知"
      aria-checked="true"
      role="checkbox"
      tabindex="0"
      @tap="emit('toggleChannel', 'sms')"
      @keydown.enter.prevent="emit('toggleChannel', 'sms')"
      @keydown.space.prevent="emit('toggleChannel', 'sms')"
    ><text class="report-reminder-prototype-copy">选择通知渠道短信通知</text></view>

    <view
      class="report-reminder-prototype-hit report-reminder-prototype-hit--confirm"
      aria-label="确认发送催办"
      role="button"
      tabindex="0"
      @tap="emit('confirm')"
      @keydown.enter.prevent="emit('confirm')"
      @keydown.space.prevent="emit('confirm')"
    ><text class="report-reminder-prototype-copy">确认发送催办</text></view>

    <view
      class="report-reminder-prototype-hit report-reminder-prototype-hit--validation"
      aria-label="查看未选择渠道校验状态"
      role="button"
      tabindex="0"
      @tap="emit('showValidation')"
      @keydown.enter.prevent="emit('showValidation')"
      @keydown.space.prevent="emit('showValidation')"
    ><text class="report-reminder-prototype-copy">查看未选择渠道校验状态</text></view>

    <view class="report-reminder-prototype-screenreader" role="region" aria-label="催办确认">
      <text>发送催办</text>
      <text>确认对象与通知渠道</text>
      <text>催办对象</text>
      <text>通知渠道</text>
      <text>催办内容预览</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits([
    'back',
    'toggleDepartment',
    'toggleChannel',
    'confirm',
    'showValidation',
  ]);
</script>

<style lang="scss" scoped>
  .report-reminder-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1845;
    background: #ffffff;
  }

  .report-reminder-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .report-reminder-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .report-reminder-prototype-hit--back {
    top: 1%;
    left: 3.7%;
    width: 10.6%;
    height: 5.6%;
  }

  .report-reminder-prototype-hit--housing,
  .report-reminder-prototype-hit--agriculture,
  .report-reminder-prototype-hit--environment {
    left: 4.3%;
    width: 91.4%;
    height: 5.8%;
  }

  .report-reminder-prototype-hit--housing { top: 16.2%; }
  .report-reminder-prototype-hit--agriculture { top: 22.1%; }
  .report-reminder-prototype-hit--environment { top: 28%; }

  .report-reminder-prototype-hit--in-app,
  .report-reminder-prototype-hit--sms {
    top: 41.4%;
    width: 43.5%;
    height: 7.2%;
  }

  .report-reminder-prototype-hit--in-app { left: 6.6%; }
  .report-reminder-prototype-hit--sms { right: 6.6%; }

  .report-reminder-prototype-hit--confirm {
    top: 75.1%;
    left: 3.1%;
    width: 93.8%;
    height: 5.6%;
  }

  .report-reminder-prototype-hit--validation {
    top: 82%;
    left: 24%;
    width: 52%;
    height: 4.5%;
  }

  .report-reminder-prototype-hit:focus-visible {
    outline: 3rpx solid #276dec;
    outline-offset: -3rpx;
  }

  .report-reminder-prototype-copy,
  .report-reminder-prototype-screenreader {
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
