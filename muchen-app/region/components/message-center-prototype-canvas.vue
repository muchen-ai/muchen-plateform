<template>
  <view class="message-center-prototype-canvas">
    <image
      class="message-center-prototype-canvas__image"
      src="/static/region/message-center-prototype-31.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="message-center-prototype-hit message-center-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="message-center-prototype-copy">返回</text></view>

    <view
      class="message-center-prototype-hit message-center-prototype-hit--all-read"
      aria-label="全部已读"
      data-key-action="message-all-read"
      role="button"
      tabindex="0"
      @tap="isAllRead = true"
      @keydown.enter.prevent="isAllRead = true"
      @keydown.space.prevent="isAllRead = true"
    ><text class="message-center-prototype-copy">全部已读</text></view>

    <view
      v-for="tab in tabs"
      :key="tab.name"
      class="message-center-prototype-hit message-center-prototype-hit--tab"
      :style="tab.style"
      :aria-label="tab.name"
      :aria-selected="activeTab === tab.name"
      data-key-action="message-filter"
      role="tab"
      tabindex="0"
      @tap="activeTab = tab.name"
      @keydown.enter.prevent="activeTab = tab.name"
      @keydown.space.prevent="activeTab = tab.name"
    ><text class="message-center-prototype-copy">{{ tab.name }}</text></view>

    <view
      v-for="message in selectableMessages"
      :key="message.id"
      class="message-center-prototype-hit message-center-prototype-hit--message"
      :style="message.style"
      :aria-label="`查看${message.title}`"
      :data-key-action="message.key"
      role="button"
      tabindex="0"
      @tap="emit('openMessage', message.id)"
      @keydown.enter.prevent="emit('openMessage', message.id)"
      @keydown.space.prevent="emit('openMessage', message.id)"
    ><text class="message-center-prototype-copy">查看{{ message.title }}</text></view>

    <view class="message-center-prototype-screenreader" role="region" aria-label="消息中心">
      <text>消息中心</text>
      <text>{{ isAllRead ? '0条未读消息' : '3条未读消息' }}</text>
      <text>全部已读</text>
      <text v-for="message in visibleMessages" :key="`label-${message.id}`">{{ message.title }}</text>
    </view>
  </view>
</template>

<script setup>
  import { computed, ref } from 'vue';

  const emit = defineEmits(['goBack', 'openMessage']);
  const activeTab = ref('全部');
  const isAllRead = ref(false);
  const tabs = Object.freeze([
    Object.freeze({ name: '全部', style: 'top: 8.2%; left: 3%; width: 12%; height: 5%;' }),
    Object.freeze({ name: '填报通知', style: 'top: 8.2%; left: 15.5%; width: 16%; height: 5%;' }),
    Object.freeze({ name: '预警', style: 'top: 8.2%; left: 32%; width: 11%; height: 5%;' }),
    Object.freeze({ name: '审核', style: 'top: 8.2%; left: 43.5%; width: 11%; height: 5%;' }),
  ]);
  const messages = Object.freeze([
    Object.freeze({ id: 'message-report-reminder', key: 'message-reporting-reminder', title: '填报提醒', category: '填报通知', style: 'top: 13.8%;' }),
    Object.freeze({ id: 'message-report-overdue', key: 'message-reporting-urge', title: '填报催办', category: '填报通知', style: 'top: 23.0%;' }),
    Object.freeze({ id: 'message-alert', key: 'message-alert-notice', title: '预警通知', category: '预警', style: 'top: 32.2%;' }),
    Object.freeze({ id: 'message-review-returned', key: 'message-review-return', title: '审核退回', category: '审核', style: 'top: 41.4%;' }),
    Object.freeze({ id: 'message-review-passed', key: 'message-review-approved', title: '审核通过', category: '审核', style: 'top: 50.6%;' }),
    Object.freeze({ id: 'message-definition-updated', key: 'message-caliber-update', title: '口径更新', category: '审核', style: 'top: 59.8%;' }),
  ]);
  const visibleMessages = computed(() =>
    activeTab.value === '全部'
      ? messages
      : messages.filter((message) => message.category === activeTab.value),
  );
  const selectableMessages = computed(() =>
    activeTab.value === '全部'
      ? messages
      : messages.filter((message) => message.category === activeTab.value),
  );
</script>

<style lang="scss" scoped>
  .message-center-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #f8f9fc; }
  .message-center-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .message-center-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .message-center-prototype-hit--back { top: 0; left: 0; width: 16%; height: 8%; }
  .message-center-prototype-hit--all-read { top: 0; right: 0; width: 19%; height: 8%; }
  .message-center-prototype-hit--message { left: 3%; width: 94%; height: 9%; }
  .message-center-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .message-center-prototype-copy, .message-center-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
