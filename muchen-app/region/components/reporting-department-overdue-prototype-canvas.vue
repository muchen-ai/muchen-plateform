<template>
  <view class="reporting-department-overdue-prototype-canvas">
    <image
      class="reporting-department-overdue-prototype-canvas__image"
      src="/static/region/reporting-department-overdue-prototype-15.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="reporting-department-overdue-prototype-hit reporting-department-overdue-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="reporting-department-overdue-prototype-copy">返回</text></view>

    <view
      class="reporting-department-overdue-prototype-hit reporting-department-overdue-prototype-hit--all"
      aria-label="筛选全部任务"
      aria-pressed="false"
      role="button"
      tabindex="0"
      @tap="emit('selectAll')"
      @keydown.enter.prevent="emit('selectAll')"
      @keydown.space.prevent="emit('selectAll')"
    ><text class="reporting-department-overdue-prototype-copy">筛选全部任务</text></view>

    <view
      class="reporting-department-overdue-prototype-hit reporting-department-overdue-prototype-hit--overdue"
      aria-label="筛选逾期任务"
      aria-pressed="true"
      role="button"
      tabindex="0"
    ><text class="reporting-department-overdue-prototype-copy">筛选逾期任务</text></view>

    <view
      class="reporting-department-overdue-prototype-hit reporting-department-overdue-prototype-hit--select"
      aria-label="选择城市更新项目投资额"
      aria-checked="false"
      role="checkbox"
      tabindex="0"
      @tap="emit('selectOverdueTask')"
      @keydown.enter.prevent="emit('selectOverdueTask')"
      @keydown.space.prevent="emit('selectOverdueTask')"
    ><text class="reporting-department-overdue-prototype-copy">选择城市更新项目投资额</text></view>

    <view
      class="reporting-department-overdue-prototype-hit reporting-department-overdue-prototype-hit--form"
      aria-label="进入城市更新项目投资额填报"
      role="button"
      tabindex="0"
      @tap="emit('openForm')"
      @keydown.enter.prevent="emit('openForm')"
      @keydown.space.prevent="emit('openForm')"
    ><text class="reporting-department-overdue-prototype-copy">进入城市更新项目投资额填报</text></view>

    <view
      class="reporting-department-overdue-prototype-hit reporting-department-overdue-prototype-hit--reminder"
      aria-label="批量选择并催办"
      role="button"
      tabindex="0"
      @tap="emit('openReminder')"
      @keydown.enter.prevent="emit('openReminder')"
      @keydown.space.prevent="emit('openReminder')"
    ><text class="reporting-department-overdue-prototype-copy">批量选择并催办</text></view>

    <view
      class="reporting-department-overdue-prototype-screenreader"
      role="region"
      aria-label="市住房城乡建设局逾期任务"
    >
      <text>市住房城乡建设局已筛选2项逾期任务。</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back', 'selectAll', 'selectOverdueTask', 'openForm', 'openReminder']);
</script>

<style lang="scss" scoped>
  .reporting-department-overdue-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1845;
    background: #ffffff;
  }

  .reporting-department-overdue-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .reporting-department-overdue-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .reporting-department-overdue-prototype-hit--back {
    top: 1.1%;
    left: 2.8%;
    width: 12%;
    height: 5.6%;
  }

  .reporting-department-overdue-prototype-hit--all {
    top: 27.3%;
    left: 3.4%;
    width: 19%;
    height: 4.6%;
  }

  .reporting-department-overdue-prototype-hit--overdue {
    top: 27.3%;
    right: 3.2%;
    width: 18%;
    height: 4.6%;
  }

  .reporting-department-overdue-prototype-hit--select {
    top: 43%;
    left: 3.5%;
    width: 29%;
    height: 6%;
  }

  .reporting-department-overdue-prototype-hit--form {
    top: 43%;
    right: 4%;
    width: 32%;
    height: 6%;
  }

  .reporting-department-overdue-prototype-hit--reminder {
    top: 90%;
    left: 4%;
    width: 92%;
    height: 5.5%;
  }

  .reporting-department-overdue-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .reporting-department-overdue-prototype-copy,
  .reporting-department-overdue-prototype-screenreader {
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
