<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f8f9fc' }">
    <message-center-prototype-canvas
      v-if="isPrototypeCanvas"
      @go-back="goBack"
      @open-message="openMessageById"
    />
    <view v-else class="message-center-page">
      <view class="message-header">
        <view
          class="message-header__back"
          role="button"
          aria-label="返回"
          tabindex="0"
          @tap="goBack"
          @keydown.enter.stop.prevent="goBack"
          @keydown.space.stop.prevent="goBack"
        >
          <uni-icons type="arrow-left" size="34" color="#10233f" />
        </view>
        <view class="message-header__copy">
          <text class="message-header__title">消息中心</text>
          <text class="message-header__subtitle">{{ unreadLabel }}</text>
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
            tabindex="0"
            @tap="selectCategory(category)"
            @keydown.enter.stop.prevent="selectCategory(category)"
            @keydown.space.stop.prevent="selectCategory(category)"
          >
            {{ category }}
          </view>
        </view>

        <view class="message-card">
          <view
            v-for="message in filteredMessages"
            :key="message.id"
            class="message-row"
            role="button"
            :aria-label="`查看${message.title}`"
            tabindex="0"
            @tap="openMessage(message)"
            @keydown.enter.stop.prevent="openMessage(message)"
            @keydown.space.stop.prevent="openMessage(message)"
          >
            <view class="message-row__icon" :class="`is-${message.tone}`">
              <uni-icons :type="message.icon" size="38" :color="iconColors[message.tone]" />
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
  import { createMessageCenterFixture } from '@/region/mock/content';
  import MessageCenterPrototypeCanvas from '@/region/components/message-center-prototype-canvas.vue';

  const categories = ref([]);
  const messages = ref([]);
  const activeCategory = ref('全部');
  const isPrototypeCanvas = ref(false);
  const iconColors = Object.freeze({
    orange: '#f0783f',
    red: '#e95851',
    purple: '#8b77e8',
    green: '#6fc4ad',
    blue: '#4d7eea',
  });

  const unreadCount = computed(() => messages.value.filter((message) => message.unread).length);
  const unreadLabel = computed(() => `${unreadCount.value}条未读消息`);
  const filteredMessages = computed(() =>
    activeCategory.value === '全部'
      ? messages.value
      : messages.value.filter((message) => message.category === activeCategory.value),
  );

  const loadMessages = async () => {
    const fixture = await PrototypeGateway.getMessages();
    categories.value = [...fixture.categories];
    messages.value = fixture.records.map((message) => Object.freeze({ ...message }));
  };

  const selectCategory = (category) => {
    activeCategory.value = category;
  };

  const markAllRead = () => {
    messages.value = messages.value.map((message) => Object.freeze({ ...message, unread: false }));
  };

  const openMessage = (message) => {
    sheep.$router.go(message.target, { messageId: message.id });
  };

  const openMessageById = (messageId) => {
    const message = createMessageCenterFixture().records.find((item) => item.id === messageId);
    if (message) sheep.$router.go(message.target, { messageId: message.id });
  };

  const goBack = () => sheep.$router.back();

  onLoad((options = {}) => {
    isPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'all';
  });

  loadMessages();
</script>

<style lang="scss" scoped>
  .message-center-page {
    min-height: 1623rpx;
    box-sizing: border-box;
    background: #f8f9fc;
    color: #10233f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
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
    font-size: 19rpx;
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
    min-height: 146rpx;
    box-sizing: border-box;
    padding: 22rpx 22rpx 21rpx;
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
  }

  .message-row__icon.is-orange {
    background: #fff4eb;
  }

  .message-row__icon.is-red {
    background: #fff0f0;
  }

  .message-row__icon.is-purple {
    background: #f7f3ff;
  }

  .message-row__icon.is-green {
    background: #effbf7;
  }

  .message-row__icon.is-blue {
    background: #f1f6ff;
  }

  .message-row__body {
    min-width: 0;
    flex: 1;
    margin-left: 18rpx;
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
    font-size: 20rpx;
    font-weight: 400;
  }

  .message-row__time {
    gap: 4rpx;
    color: #a2a7af;
    font-size: 13rpx;
  }

  .message-row__dot {
    width: 8rpx;
    height: 8rpx;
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
    font-size: 16rpx;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .message-row__hint {
    margin-top: 19rpx;
    color: #b3b6bc;
    font-size: 16rpx;
  }
</style>
