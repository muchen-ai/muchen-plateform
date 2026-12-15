<template>
  <s-layout title="我的反馈" :bgStyle="{ color: 'var(--ui-BG)' }" :onShareAppMessage="false">
    <view class="feedback">
      <s-primary-button v-if="!ready" @activate="showAuthModal()">登录查看反馈</s-primary-button>
      <template v-else>
        <view class="filters">
          <button
            v-for="(label, index) in filters"
            :key="label"
            class="ss-reset-button text-action"
            :class="{ active: index === selected }"
            :aria-pressed="index === selected"
            @tap="select(index)"
          >{{ label }}</button>
        </view>
        <button
          v-for="item in records"
          :key="item.id"
          class="ss-reset-button record"
          @tap="sheep.$router.go('/pages/feedback/detail', { id: item.id })"
        >
          <view class="meta">
            <text class="status">{{ statuses[item.status] }}</text>
            <text>{{ formatTime(item.createTime) }}</text>
          </view>
          <view class="content">{{ item.content }}</view>
          <view v-if="item.reply" class="reply">回复　{{ item.reply }}</view>
        </button>
        <view v-if="error" class="notice" role="alert">
          <text>{{ error }}</text>
          <button class="ss-reset-button text-action" @tap="load">重试</button>
        </view>
        <view v-else-if="loading" class="notice">正在加载…</view>
        <view v-else-if="!records.length" class="notice">{{ selected ? '该状态下暂无反馈' : '暂无反馈记录' }}</view>
        <button v-else-if="hasMore" class="ss-reset-button text-action" @tap="load">加载更多</button>
        <view class="new-action">
          <s-primary-button @activate="sheep.$router.go('/pages/feedback/create')">提交反馈</s-primary-button>
        </view>
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import { ref } from 'vue';
  import { onPullDownRefresh, onUnload } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import Feedback from '@/sheep/api/feedback/feedback';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { formatTime, statuses, useFeedbackPage } from './feedback';

  const filters = ['全部', ...statuses];
  const records = ref([]);
  const selected = ref(0);
  const error = ref('');
  const loading = ref(false);
  const hasMore = ref(false);
  let pageNo = 1;
  let generation = 0;
  const ready = useFeedbackPage('/pages/feedback/list', refresh, reset);

  function reset() {
    generation++;
    records.value = [];
    pageNo = 1;
    loading.value = false;
    hasMore.value = false;
    error.value = '';
  }

  async function load() {
    if (loading.value || !ready.value) return;
    const current = generation;
    loading.value = true;
    error.value = '';
    const result = await Feedback.page(pageNo, selected.value ? selected.value - 1 : null).catch(() => null);
    if (current !== generation) return;
    loading.value = false;
    if (result?.code !== 0 || !Array.isArray(result.data?.list)) {
      error.value = result?.msg || '反馈加载失败，请重试';
      return;
    }
    const { list, total } = result.data;
    records.value.push(...list);
    hasMore.value = list.length > 0 && records.value.length < total;
    pageNo++;
  }

  function refresh() {
    reset();
    return load();
  }

  function select(index) {
    if (selected.value === index) return;
    selected.value = index;
    refresh();
  }

  function onCreated() {
    selected.value = 0;
    refresh();
  }

  uni.$on('feedback-created', onCreated);
  onUnload(() => uni.$off('feedback-created', onCreated));
  onPullDownRefresh(async () => {
    try {
      await refresh();
    } finally {
      uni.stopPullDownRefresh();
    }
  });
</script>

<style lang="scss" scoped>
  @import './feedback.scss';

  .filters {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid var(--ui-Line);
  }

  .filters .text-action {
    color: var(--ui-TC-1);
    border-radius: 0;
    border-bottom: 2px solid transparent;
    margin: 0;
  }

  .filters .active {
    color: var(--s-accent);
    font-weight: 600;
    border-color: currentColor;
  }

  .record {
    display: block;
    width: 100%;
    padding: 32rpx 0;
    border-radius: 0;
    border-bottom: 1px solid var(--ui-Line);
    text-align: left;
    color: var(--ui-TC);
    font-size: 30rpx;
    line-height: 1.55;
  }

  .content, .reply {
    margin-top: 12rpx;
    display: -webkit-box;
    overflow: hidden;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    word-break: break-all;
  }

  .reply {
    -webkit-line-clamp: 1;
    color: var(--ui-TC-1);
    font-size: 26rpx;
  }

  .new-action {
    margin-top: 32rpx;
  }
</style>
