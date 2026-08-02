<template>
  <view class="submitted-task-list-prototype-canvas">
    <image
      class="submitted-task-list-prototype-canvas__image"
      src="/static/region/submitted-task-list-prototype-43.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="submitted-task-list-prototype-hit submitted-task-list-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="submitted-task-list-prototype-copy">返回</text></view>

    <view
      v-for="tab in tabs"
      :key="tab.status"
      class="submitted-task-list-prototype-hit submitted-task-list-prototype-hit--tab"
      :style="tab.style"
      :aria-label="tab.name"
      :aria-selected="tab.status === 'review'"
      role="tab"
      tabindex="0"
      @tap="onTab(tab.status)"
      @keydown.enter.prevent="onTab(tab.status)"
      @keydown.space.prevent="onTab(tab.status)"
    ><text class="submitted-task-list-prototype-copy">{{ tab.name }}</text></view>

    <view
      v-for="task in tasks"
      :key="task.taskId"
      class="submitted-task-list-prototype-hit submitted-task-list-prototype-hit--task"
      :style="task.style"
      :aria-label="`查看审核任务 ${task.title}`"
      role="button"
      tabindex="0"
      @tap="emit('openReportingForm', task.taskId)"
      @keydown.enter.prevent="emit('openReportingForm', task.taskId)"
      @keydown.space.prevent="emit('openReportingForm', task.taskId)"
    ><text class="submitted-task-list-prototype-copy">查看审核任务 {{ task.title }}</text></view>

    <view class="submitted-task-list-prototype-screenreader" role="region" aria-label="我的填报已提交">
      <text>我的填报</text>
      <text>提交后任务状态已同步</text>
      <text>待填报 2</text>
      <text>待审核 3</text>
      <text>已完成 12</text>
      <text>“工业投资完成额”已提交，待填报从3项变为2项，待审核增至3项。</text>
      <text v-for="task in tasks" :key="`copy-${task.taskId}`">{{ task.title }}</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['goBack', 'switchDynamic', 'openReportingForm']);
  const tabs = Object.freeze([
    Object.freeze({ status: 'pending', name: '待填报 2', style: 'top: 7%; left: 3%; width: 29%; height: 6%;' }),
    Object.freeze({ status: 'review', name: '待审核 3', style: 'top: 7%; left: 35%; width: 29%; height: 6%;' }),
    Object.freeze({ status: 'completed', name: '已完成 12', style: 'top: 7%; left: 68%; width: 29%; height: 6%;' }),
  ]);
  const tasks = Object.freeze([
    Object.freeze({ taskId: 'task-2026-06-statistics', title: '工业投资完成额', style: 'top: 19.5%;' }),
    Object.freeze({ taskId: 'task-2026-06-industry-growth', title: '规上工业增加值增速', style: 'top: 35.3%;' }),
    Object.freeze({ taskId: 'task-2026-06-market-entities', title: '市场主体新增数量', style: 'top: 51.1%;' }),
  ]);
  const onTab = (status) => {
    if (status !== 'review') emit('switchDynamic', status);
  };
</script>

<style lang="scss" scoped>
  .submitted-task-list-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #f8f9fc; }
  .submitted-task-list-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .submitted-task-list-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .submitted-task-list-prototype-hit--back { top: 0; left: 0; width: 16%; height: 8%; }
  .submitted-task-list-prototype-hit--task { left: 3%; width: 94%; height: 15%; }
  .submitted-task-list-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .submitted-task-list-prototype-copy, .submitted-task-list-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
