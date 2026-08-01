<template>
  <view class="reporting-department-prototype-canvas">
    <image
      class="reporting-department-prototype-canvas__image"
      src="/static/region/reporting-department-prototype-14.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="reporting-department-prototype-hit reporting-department-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="reporting-department-prototype-copy">返回</text></view>

    <view
      class="reporting-department-prototype-hit reporting-department-prototype-hit--contact"
      aria-label="联系责任人"
      role="button"
      tabindex="0"
      @tap="emit('contact')"
      @keydown.enter.prevent="emit('contact')"
      @keydown.space.prevent="emit('contact')"
    ><text class="reporting-department-prototype-copy">联系责任人</text></view>

    <view
      class="reporting-department-prototype-hit reporting-department-prototype-hit--overdue"
      aria-label="筛选逾期任务"
      role="button"
      tabindex="0"
      @tap="emit('filterOverdue')"
      @keydown.enter.prevent="emit('filterOverdue')"
      @keydown.space.prevent="emit('filterOverdue')"
    ><text class="reporting-department-prototype-copy">筛选逾期任务</text></view>

    <view
      class="reporting-department-prototype-hit reporting-department-prototype-hit--select-first"
      aria-label="选择商品房销售面积"
      aria-checked="false"
      role="checkbox"
      tabindex="0"
      @tap="emit('selectFirstTask')"
      @keydown.enter.prevent="emit('selectFirstTask')"
      @keydown.space.prevent="emit('selectFirstTask')"
    ><text class="reporting-department-prototype-copy">选择商品房销售面积</text></view>

    <view
      class="reporting-department-prototype-hit reporting-department-prototype-hit--open-first"
      aria-label="进入商品房销售面积填报"
      role="button"
      tabindex="0"
      @tap="emit('openFirstForm')"
      @keydown.enter.prevent="emit('openFirstForm')"
      @keydown.space.prevent="emit('openFirstForm')"
    ><text class="reporting-department-prototype-copy">进入商品房销售面积填报</text></view>

    <view
      class="reporting-department-prototype-hit reporting-department-prototype-hit--reminder"
      aria-label="批量选择并催办"
      role="button"
      tabindex="0"
      @tap="emit('openReminder')"
      @keydown.enter.prevent="emit('openReminder')"
      @keydown.space.prevent="emit('openReminder')"
    ><text class="reporting-department-prototype-copy">批量选择并催办</text></view>

    <view
      class="reporting-department-prototype-screenreader"
      role="region"
      aria-label="市住房城乡建设局填报详情"
    >
      <text>市住房城乡建设局部门填报详情，应填任务13项，已填报8项。</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits([
    'back',
    'contact',
    'filterOverdue',
    'selectFirstTask',
    'openFirstForm',
    'openReminder',
  ]);
</script>

<style lang="scss" scoped>
  .reporting-department-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1953;
    background: #ffffff;
  }

  .reporting-department-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 228.9566vw;
  }

  .reporting-department-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .reporting-department-prototype-hit--back {
    top: 1.1%;
    left: 2.8%;
    width: 12%;
    height: 5.2%;
  }

  .reporting-department-prototype-hit--contact {
    top: 18.5%;
    right: 3.8%;
    width: 16%;
    height: 4.2%;
  }

  .reporting-department-prototype-hit--overdue {
    top: 27.3%;
    right: 3.2%;
    width: 18%;
    height: 4.6%;
  }

  .reporting-department-prototype-hit--select-first {
    top: 43%;
    left: 3.5%;
    width: 25%;
    height: 6%;
  }

  .reporting-department-prototype-hit--open-first {
    top: 43%;
    right: 4%;
    width: 32%;
    height: 6%;
  }

  .reporting-department-prototype-hit--reminder {
    top: 90%;
    left: 4%;
    width: 92%;
    height: 5.5%;
  }

  .reporting-department-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .reporting-department-prototype-copy,
  .reporting-department-prototype-screenreader {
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
