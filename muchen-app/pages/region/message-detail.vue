<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f8f9fc' }">
    <reporting-notice-prototype-canvas
      v-if="isPrototypeCanvas"
      @go-back="goBack"
      @open-reporting-task="openReportingTask"
    />
    <view v-else class="reporting-notice-page">
      <view class="message-header">
        <view class="message-header__back" @tap="goBack">
          <uni-icons type="left" size="34" color="#10233f" />
        </view>
        <view class="message-header__copy">
          <text class="message-header__title">消息中心</text>
          <text class="message-header__subtitle">{{ messageSummary }}</text>
        </view>
        <text class="message-header__action" @tap="markAllRead">全部已读</text>
      </view>

      <view class="message-content">
        <view class="message-tabs" role="tablist">
          <view
            v-for="category in categories"
            :key="category"
            class="message-tab"
            :class="{ 'is-active': activeCategory === category }"
            role="tab"
            :aria-selected="activeCategory === category"
            @tap="selectCategory(category)"
          >
            {{ category }}
          </view>
        </view>

        <view class="message-card">
          <view
            v-for="message in filteredMessages"
            :key="message.id"
            class="message-row"
            @tap="openReportingTask"
          >
            <view class="message-row__icon">
              <uni-icons type="compose" size="38" color="#f0783f" />
            </view>
            <view class="message-row__body">
              <view class="message-row__heading">
                <text class="message-row__title">{{ message.title }}</text>
                <view class="message-row__time">
                  <text>{{ message.time }}</text>
                  <view v-if="message.unread" class="message-row__dot"></view>
                </view>
              </view>
              <text class="message-row__content">{{ message.content }}</text>
              <text class="message-row__hint">
                {{ message.unread ? '点击查看详情' : '已读' }}
              </text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { onLoad } from '@dcloudio/uni-app';
  import { computed, ref } from 'vue';
  import sheep from '@/sheep';
  import { PrototypeGateway } from '@/region/mock';
  import ReportingNoticePrototypeCanvas from '@/region/components/reporting-notice-prototype-canvas.vue';

  const categories = ref([]);
  const messages = ref([]);
  const activeCategory = ref('填报通知');
  const isPrototypeCanvas = ref(false);

  const filteredMessages = computed(() =>
    activeCategory.value === '全部'
      ? messages.value
      : messages.value.filter((message) => message.category === activeCategory.value),
  );
  const messageSummary = computed(() => {
    const records = filteredMessages.value;
    const unreadCount = records.filter((message) => message.unread).length;
    if (activeCategory.value === '填报通知') {
      return `${records.length}条填报通知，${unreadCount ? '均未读' : '均已读'}`;
    }
    return `${records.length}条消息，${unreadCount}条未读`;
  });

  const loadMessages = async () => {
    const fixture = await PrototypeGateway.getMessages();
    categories.value = [...fixture.categories];
    messages.value = fixture.records.map((message) => Object.freeze({ ...message }));
  };

  const selectCategory = (category) => {
    activeCategory.value = category;
  };

  const markAllRead = () => {
    messages.value = messages.value.map((message) =>
      Object.freeze({ ...message, unread: false }),
    );
  };

  const openReportingTask = () => {
    sheep.$router.go('/pages/region/reporting-tasks', { prototypeScene: 'pending' });
  };

  const goBack = () => sheep.$router.back();

  onLoad((options = {}) => {
    isPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'reporting-notice';
  });

  loadMessages();
</script>

<style lang="scss" scoped>
  .reporting-notice-page {
    min-height: 1623rpx;
    box-sizing: border-box;
    background: #f8f9fc;
    color: #10233f;
    font-family:
      'PingFang SC',
      'Microsoft YaHei',
      sans-serif;
  }

  .message-header {
    position: relative;
    display: flex;
    height: 118rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e3e7ed;
    background: #fff;
  }

  .message-header__back {
    position: absolute;
    left: 24rpx;
    display: flex;
    width: 54rpx;
    height: 64rpx;
    align-items: center;
    justify-content: flex-start;
  }

  .message-header__copy {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }

  .message-header__title {
    font-size: 34rpx;
    font-weight: 650;
    letter-spacing: 1rpx;
    line-height: 45rpx;
  }

  .message-header__subtitle {
    color: #89919e;
    font-size: 19rpx;
    line-height: 28rpx;
  }

  .message-header__action {
    position: absolute;
    right: 24rpx;
    color: #1767e8;
    font-size: 23rpx;
  }

  .message-content {
    padding: 28rpx 23rpx 80rpx;
  }

  .message-tabs {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  .message-tab {
    display: flex;
    height: 55rpx;
    min-width: 78rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    padding: 0 20rpx;
    border: 2rpx solid #dce1e8;
    border-radius: 28rpx;
    background: #fff;
    color: #7d8490;
    font-size: 20rpx;
  }

  .message-tab.is-active {
    border-color: #1969ed;
    color: #1767e8;
    font-weight: 600;
  }

  .message-card {
    margin-top: 25rpx;
    overflow: hidden;
    border: 2rpx solid #dce2ea;
    border-radius: 23rpx;
    background: #fff;
    box-shadow: 0 3rpx 12rpx rgba(34, 62, 100, 0.035);
  }

  .message-row {
    display: flex;
    min-height: 150rpx;
    box-sizing: border-box;
    padding: 22rpx 23rpx 21rpx;
    border-bottom: 2rpx solid #e3e8ee;
  }

  .message-row:last-child {
    border-bottom: 0;
  }

  .message-row__icon {
    display: flex;
    width: 72rpx;
    height: 72rpx;
    flex: none;
    align-items: center;
    justify-content: center;
    border-radius: 20rpx;
    background: #fff4eb;
  }

  .message-row__body {
    min-width: 0;
    flex: 1;
    margin-left: 22rpx;
  }

  .message-row__heading,
  .message-row__time {
    display: flex;
    align-items: center;
  }

  .message-row__heading {
    justify-content: space-between;
  }

  .message-row__title {
    color: #172a48;
    font-size: 23rpx;
    font-weight: 600;
  }

  .message-row__time {
    gap: 4rpx;
    color: #a2a7af;
    font-size: 16rpx;
  }

  .message-row__dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: #ef564b;
  }

  .message-row__content,
  .message-row__hint {
    display: block;
  }

  .message-row__content {
    overflow: hidden;
    margin-top: 9rpx;
    color: #6e7786;
    font-size: 20rpx;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .message-row__hint {
    margin-top: 19rpx;
    color: #b3b6bc;
    font-size: 16rpx;
  }
</style>
