<template>
  <s-layout title="反馈详情" :bgStyle="{ color: 'var(--ui-BG)' }" :onShareAppMessage="false">
    <view class="feedback">
      <s-primary-button v-if="!ready" @activate="showAuthModal()">登录查看反馈</s-primary-button>
      <view v-else-if="error" class="notice" role="alert">
        <text>{{ error }}</text>
        <button v-if="validId" class="ss-reset-button text-action" @tap="load">重试</button>
      </view>
      <view v-else-if="!record" class="notice">正在加载…</view>
      <template v-else>
        <view class="meta">
          <text class="status">{{ statuses[record.status] }}</text>
          <text>{{ formatTime(record.createTime) }}</text>
        </view>
        <view class="body">{{ record.content }}</view>
        <view v-if="attachments.length" class="attachments">
          <view v-for="(file, index) in attachments" :key="file.id">
            <image
              v-if="file.path"
              :src="file.path"
              mode="aspectFill"
              class="photo"
              :aria-label="'附件 ' + (index + 1)"
              @tap="preview(file)"
              @error="clear(file)"
            />
            <button v-else class="ss-reset-button text-action photo" :disabled="file.loading" @tap="download(file)">
              {{ file.loading ? '加载中…' : '重试' }}
            </button>
          </view>
        </view>
        <view v-if="record.reply" class="response">
          <view class="meta">
            <text class="status">回复</text>
            <text>{{ formatTime(record.updateTime) }}</text>
          </view>
          <view class="body">{{ record.reply }}</view>
        </view>
        <view v-else class="waiting">有新的回复时，会显示在这里。</view>
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import { ref } from 'vue';
  import Feedback from '@/sheep/api/feedback/feedback';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { formatTime, statuses, useFeedbackPage, releaseImage } from './feedback';

  const record = ref(null);
  const attachments = ref([]);
  const error = ref('');
  const validId = ref(false);
  let id;
  let generation = 0;
  const ready = useFeedbackPage('/pages/feedback/detail', (params) => {
    id = Number(params.id);
    validId.value = Number.isSafeInteger(id) && id > 0;
    if (validId.value) load();
    else error.value = '无效的反馈编号';
  }, reset);

  function clear(file) {
    releaseImage(file.path);
    file.path = '';
  }

  function reset() {
    generation++;
    record.value = null;
    attachments.value.forEach(clear);
    attachments.value = [];
    error.value = '';
  }

  async function load() {
    const current = ++generation;
    error.value = '';
    const result = await Feedback.detail(id).catch(() => null);
    if (current !== generation) return;
    if (result?.code !== 0 || !result.data) {
      error.value = result?.msg || '反馈详情加载失败，请重试';
      return;
    }
    record.value = result.data;
    attachments.value = (result.data.attachmentIds || []).map((id) => ({ id, path: '', loading: false }));
    attachments.value.forEach(download);
  }

  async function download(file) {
    if (file.loading) return;
    const current = generation;
    file.loading = true;
    const path = await Feedback.attachment(file.id).catch(() => '');
    if (current !== generation) {
      releaseImage(path);
      return;
    }
    file.path = path || '';
    file.loading = false;
  }

  function preview(file) {
    const urls = attachments.value.map((item) => item.path).filter(Boolean);
    uni.previewImage({ current: file.path, urls });
  }
</script>

<style lang="scss" scoped>
  @import './feedback.scss';

  .body {
    margin-top: 20rpx;
    white-space: pre-wrap;
    word-break: break-all;
  }

  .attachments {
    display: flex;
    gap: 24rpx;
    margin-top: 32rpx;
  }

  .response, .waiting {
    border-top: 1px solid var(--ui-Line);
    margin-top: 48rpx;
    padding-top: 32rpx;
  }

  .waiting {
    color: var(--ui-TC-1);
    font-size: 28rpx;
  }
</style>
