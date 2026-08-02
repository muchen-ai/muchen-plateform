<template>
  <view class="pending-review-tasks-prototype-canvas">
    <image
      class="pending-review-tasks-prototype-canvas__image"
      src="/static/region/pending-review-tasks-prototype-34.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="pending-review-tasks-prototype-hit pending-review-tasks-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="pending-review-tasks-prototype-copy">返回</text></view>

    <view
      v-for="tab in tabs"
      :key="tab.status"
      class="pending-review-tasks-prototype-hit pending-review-tasks-prototype-hit--tab"
      :style="tab.style"
      :aria-label="tab.name"
      :aria-selected="tab.status === 'review'"
      role="tab"
      tabindex="0"
      @tap="onTab(tab.status)"
      @keydown.enter.prevent="onTab(tab.status)"
      @keydown.space.prevent="onTab(tab.status)"
    ><text class="pending-review-tasks-prototype-copy">{{ tab.name }}</text></view>

    <view
      v-for="task in tasks"
      :key="task.taskId"
      class="pending-review-tasks-prototype-hit pending-review-tasks-prototype-hit--task"
      :style="task.style"
      :aria-label="`查看审核任务 ${task.title}`"
      :data-key-action="task.taskId"
      role="button"
      tabindex="0"
      @tap="emit('openReportingForm', task.taskId)"
      @keydown.enter.prevent="emit('openReportingForm', task.taskId)"
      @keydown.space.prevent="emit('openReportingForm', task.taskId)"
    ><text class="pending-review-tasks-prototype-copy">查看审核任务 {{ task.title }}</text></view>

    <view class="pending-review-tasks-prototype-screenreader" role="region" aria-label="我的填报待审核">
      <text>我的填报</text>
      <text>当前账号的指标填报任务</text>
      <text>规上工业增加值增速</text>
      <text>市场主体新增数量</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['goBack', 'switchDynamic', 'openReportingForm']);
  const tabs = Object.freeze([
    Object.freeze({ status: 'pending', name: '待填报 3', style: 'top: 8.2%; left: 3%; width: 29%; height: 5%;' }),
    Object.freeze({ status: 'review', name: '待审核 2', style: 'top: 8.2%; left: 35%; width: 29%; height: 5%;' }),
    Object.freeze({ status: 'completed', name: '已完成 12', style: 'top: 8.2%; left: 68%; width: 29%; height: 5%;' }),
  ]);
  const tasks = Object.freeze([
    Object.freeze({ taskId: 'task-2026-06-industry-growth', title: '规上工业增加值增速', style: 'top: 15.2%;' }),
    Object.freeze({ taskId: 'task-2026-06-market-entities', title: '市场主体新增数量', style: 'top: 30.8%;' }),
  ]);
  const onTab = (status) => {
    if (status !== 'review') emit('switchDynamic', status);
  };
</script>

<style lang="scss" scoped>
  .pending-review-tasks-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #f8f9fc; }
  .pending-review-tasks-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .pending-review-tasks-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .pending-review-tasks-prototype-hit--back { top: 0; left: 0; width: 16%; height: 8%; }
  .pending-review-tasks-prototype-hit--task { left: 3%; width: 94%; height: 15%; }
  .pending-review-tasks-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .pending-review-tasks-prototype-copy, .pending-review-tasks-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
