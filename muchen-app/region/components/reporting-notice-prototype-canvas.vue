<template>
  <view class="reporting-notice-prototype-canvas">
    <image
      class="reporting-notice-prototype-canvas__image"
      src="/static/region/reporting-notice-prototype-32.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="reporting-notice-prototype-hit reporting-notice-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="reporting-notice-prototype-copy">返回</text></view>

    <view
      class="reporting-notice-prototype-hit reporting-notice-prototype-hit--all-read"
      aria-label="全部已读"
      data-key-action="notice-all-read"
      role="button"
      tabindex="0"
      @tap="isAllRead = true"
      @keydown.enter.prevent="isAllRead = true"
      @keydown.space.prevent="isAllRead = true"
    ><text class="reporting-notice-prototype-copy">全部已读</text></view>

    <view
      v-for="tab in tabs"
      :key="tab.name"
      class="reporting-notice-prototype-hit reporting-notice-prototype-hit--tab"
      :style="tab.style"
      :aria-label="tab.name"
      :aria-selected="activeTab === tab.name"
      role="tab"
      tabindex="0"
      @tap="activeTab = tab.name"
      @keydown.enter.prevent="activeTab = tab.name"
      @keydown.space.prevent="activeTab = tab.name"
    ><text class="reporting-notice-prototype-copy">{{ tab.name }}</text></view>

    <view
      v-for="message in reportingMessages"
      :key="message.id"
      class="reporting-notice-prototype-hit reporting-notice-prototype-hit--message"
      :style="message.style"
      :aria-label="`查看${message.title}`"
      :data-key-action="message.key"
      role="button"
      tabindex="0"
      @tap="emit('openReportingTask')"
      @keydown.enter.prevent="emit('openReportingTask')"
      @keydown.space.prevent="emit('openReportingTask')"
    ><text class="reporting-notice-prototype-copy">查看{{ message.title }}</text></view>

    <view class="reporting-notice-prototype-screenreader" role="region" aria-label="消息中心填报通知">
      <text>消息中心</text>
      <text>{{ isAllRead ? '2条填报通知，均已读' : '2条填报通知，均未读' }}</text>
      <text>全部已读</text>
      <text v-if="activeTab === '填报通知'">填报提醒</text>
      <text v-if="activeTab === '填报通知'">填报催办</text>
    </view>
  </view>
</template>

<script setup>
  import { ref } from 'vue';

  const emit = defineEmits(['goBack', 'openReportingTask']);
  const activeTab = ref('填报通知');
  const isAllRead = ref(false);
  const tabs = Object.freeze([
    Object.freeze({ name: '全部', style: 'top: 8.2%; left: 3%; width: 12%; height: 5%;' }),
    Object.freeze({ name: '填报通知', style: 'top: 8.2%; left: 15.5%; width: 16%; height: 5%;' }),
    Object.freeze({ name: '预警', style: 'top: 8.2%; left: 32%; width: 11%; height: 5%;' }),
    Object.freeze({ name: '审核', style: 'top: 8.2%; left: 43.5%; width: 11%; height: 5%;' }),
  ]);
  const reportingMessages = Object.freeze([
    Object.freeze({ id: 'message-report-reminder', key: 'notice-reporting-reminder', title: '填报提醒', style: 'top: 13.8%;' }),
    Object.freeze({ id: 'message-report-overdue', key: 'notice-reporting-urge', title: '填报催办', style: 'top: 23%;' }),
  ]);
</script>

<style lang="scss" scoped>
  .reporting-notice-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #f8f9fc; }
  .reporting-notice-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .reporting-notice-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .reporting-notice-prototype-hit--back { top: 0; left: 0; width: 16%; height: 8%; }
  .reporting-notice-prototype-hit--all-read { top: 0; right: 0; width: 19%; height: 8%; }
  .reporting-notice-prototype-hit--message { left: 3%; width: 94%; height: 9%; }
  .reporting-notice-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .reporting-notice-prototype-copy, .reporting-notice-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
