<template>
  <view class="pending-reporting-tasks-prototype-canvas">
    <image
      class="pending-reporting-tasks-prototype-canvas__image"
      src="/static/region/pending-reporting-tasks-prototype-33.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="pending-reporting-tasks-prototype-hit pending-reporting-tasks-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="pending-reporting-tasks-prototype-copy">返回</text></view>

    <view
      v-for="task in tasks"
      :key="task.id"
      class="pending-reporting-tasks-prototype-hit pending-reporting-tasks-prototype-hit--task"
      :style="task.style"
      :aria-label="`进入填报 ${task.title}`"
      :data-key-action="task.id"
      role="button"
      tabindex="0"
      @tap="emit('openReportingForm', task.taskId)"
      @keydown.enter.prevent="emit('openReportingForm', task.taskId)"
      @keydown.space.prevent="emit('openReportingForm', task.taskId)"
    ><text class="pending-reporting-tasks-prototype-copy">进入填报 {{ task.title }}</text></view>

    <view class="pending-reporting-tasks-prototype-screenreader" role="region" aria-label="我的填报">
      <text>我的填报</text>
      <text>当前账号的指标填报任务</text>
      <text>待填报 3</text>
      <text>待审核 2</text>
      <text>已完成 12</text>
      <text v-for="task in tasks" :key="`copy-${task.id}`">{{ task.title }}</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['goBack', 'openReportingForm']);
  const tasks = Object.freeze([
    Object.freeze({ id: 'pending-industrial-investment', taskId: 'task-2026-06-statistics', title: '工业投资完成额', style: 'top: 15.2%;' }),
    Object.freeze({ id: 'pending-public-budget', taskId: 'task-2026-06-budget', title: '一般公共预算收入', style: 'top: 31.9%;' }),
    Object.freeze({ id: 'pending-provincial-project', taskId: 'task-2026-06-major-project', title: '省列重大项目完成投资', style: 'top: 48.6%;' }),
  ]);
</script>

<style lang="scss" scoped>
  .pending-reporting-tasks-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #f8f9fc; }
  .pending-reporting-tasks-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .pending-reporting-tasks-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .pending-reporting-tasks-prototype-hit--back { top: 0; left: 0; width: 16%; height: 8%; }
  .pending-reporting-tasks-prototype-hit--task { left: 3%; width: 94%; height: 16%; }
  .pending-reporting-tasks-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .pending-reporting-tasks-prototype-copy, .pending-reporting-tasks-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
