<template>
  <s-layout title="提交反馈" :bgStyle="{ color: 'var(--ui-BG)' }" :onShareAppMessage="false">
    <view class="feedback">
      <s-primary-button v-if="!ready" @activate="showAuthModal()">登录后继续</s-primary-button>
      <view v-else-if="checkingAccount" class="notice">正在恢复编辑…</view>
      <template v-else>
        <label for="feedback-content" class="label">问题或建议</label>
        <textarea
          id="feedback-content"
          v-model="content"
          class="description"
          placeholder="请描述你遇到的问题或建议"
          :maxlength="1000"
          :disabled="submitting"
          @input="error = ''"
        />
        <view class="count">{{ content.length }} / 1000</view>
        <view class="meta">
          <text class="label">图片（选填）</text>
          <button v-if="files.length < 3" class="ss-reset-button text-action add" :disabled="submitting" @tap="choose">
            添加图片
          </button>
        </view>
        <text class="hint">最多 3 张 JPEG 或 PNG，每张不超过 2 MB。请遮挡个人信息。</text>
        <view v-for="(file, index) in files" :key="file.path" class="file">
          <image :src="file.path" mode="aspectFill" class="photo" @tap="preview(file)" />
          <view class="progress">
            <text v-if="file.error" class="problem">{{ file.error }}</text>
            <text v-else>{{ file.id ? '已上传' : '正在上传…' }}</text>
            <button v-if="file.error" class="ss-reset-button text-action" @tap="upload(file)">重试</button>
          </view>
          <button class="ss-reset-button text-action" :disabled="submitting" @tap="remove(index)">移除</button>
        </view>
        <view v-if="error" class="problem" role="alert">{{ error }}</view>
        <view class="submit">
          <s-primary-button :disabled="!canSubmit" :loading="submitting" @activate="submit">提交反馈</s-primary-button>
        </view>
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref, watch } from 'vue';
  import sheep from '@/sheep';
  import Feedback from '@/sheep/api/feedback/feedback';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { releaseImage, useFeedbackPage } from './feedback';

  const content = ref('');
  const files = ref([]);
  const error = ref('');
  const submitting = ref(false);
  const canSubmit = computed(() => !!content.value.trim() && files.value.every((file) => file.id));
  let generation = 0;
  let lastSubmission;
  const user = sheep.$store('user');
  const checkingAccount = ref(false);
  let ownerId = user.userInfo.id;
  const ready = useFeedbackPage('/pages/feedback/create', restore, reset);

  watch(() => user.userInfo.id, (id) => {
    if (id && !ownerId) ownerId = id;
  });

  // 登录过期时隐藏草稿，只允许原会员继续。页面卸载后不持久化文字或图片。
  async function restore() {
    if (!ownerId || (!content.value && !files.value.length)) return;
    const current = generation;
    checkingAccount.value = true;
    const account = await user.getInfo().catch(() => null);
    if (current !== generation) return;
    if (account?.id !== ownerId) discard();
    ownerId = account?.id;
    checkingAccount.value = false;
  }

  function reset(unloaded = false) {
    generation++;
    checkingAccount.value = false;
    submitting.value = false;
    if (unloaded || !ownerId) discard();
  }

  function discard() {
    lastSubmission = null;
    content.value = '';
    files.value.forEach((file) => releaseImage(file.path));
    files.value = [];
    error.value = '';
  }

  async function choose() {
    if (files.value.length >= 3 || submitting.value) return;
    error.value = '';
    const current = generation;
    try {
      const result = await uni.chooseImage({ count: 3 - files.value.length, sizeType: ['original'] });
      if (current !== generation || submitting.value) return;
      const selected = result.tempFiles.slice(0, 3 - files.value.length);
      selected.forEach((file, index) => {
        const path = file.path || result.tempFilePaths[index];
        const name = file.name || path;
        if (file.size > 2 * 1024 * 1024 || (/\.\w+$/.test(name) && !/\.(png|jpe?g)$/i.test(name))) {
          error.value = '请选择 2 MB 以内的 JPEG 或 PNG 图片';
          releaseImage(path);
          return;
        }
        files.value.push({ path, id: null, error: '', loading: false });
        upload(files.value[files.value.length - 1]);
      });
    } catch (reason) {
      if (current === generation && !reason.errMsg?.includes('cancel')) error.value = '选取图片失败，请重试';
    }
  }

  function preview(file) {
    uni.previewImage({ current: file.path, urls: files.value.map((item) => item.path) });
  }

  function remove(index) {
    const [file] = files.value.splice(index, 1);
    releaseImage(file.path);
    error.value = '';
  }

  async function upload(file) {
    if (file.loading || file.id) return;
    file.loading = true;
    file.error = '';
    try {
      file.id = await Feedback.upload(file.path);
    } catch (reason) {
      file.error = reason.message || '上传失败';
    } finally {
      file.loading = false;
    }
  }

  async function submit() {
    if (!canSubmit.value || submitting.value) return;
    const current = generation;
    submitting.value = true;
    error.value = '';
    const data = { content: content.value.trim(), attachmentIds: files.value.map((file) => file.id) };
    // 超时后原样重试复用同一请求号，修改文字或附件后视为新提交。
    const body = JSON.stringify(data);
    if (lastSubmission?.body !== body) {
      lastSubmission = { body, requestId: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) };
    }
    const result = await Feedback.create({ ...data, requestId: lastSubmission.requestId }).catch(() => null);
    if (current !== generation) return;
    submitting.value = false;
    if (result?.code !== 0 || !result.data) {
      error.value = result?.msg || '提交失败，请重试';
      return;
    }
    const pages = getCurrentPages();
    if (pages[pages.length - 2]?.route === 'pages/feedback/list') {
      uni.$emit('feedback-created');
      sheep.$router.back();
    } else {
      sheep.$router.redirect('/pages/feedback/list');
    }
    uni.showToast({ title: '反馈已提交', icon: 'success' });
  }
</script>

<style lang="scss" scoped>
  @import './feedback.scss';

  .label {
    font-weight: 600;
    color: var(--ui-TC);
    font-size: 30rpx;
  }

  .description {
    width: 100%;
    box-sizing: border-box;
    height: 280rpx;
    padding: 20rpx;
    margin-top: 20rpx;
    border-radius: 12rpx;
    border: 1px solid var(--ui-Line);
    line-height: 1.6;
    font-size: 30rpx;
  }

  .count, .hint, .progress {
    color: var(--ui-TC-1);
    font-size: 26rpx;
  }

  .count {
    text-align: right;
    margin: 8rpx 0 24rpx;
  }

  .add {
    margin: 0;
  }

  .submit {
    margin-top: 56rpx;
  }

  .file {
    display: flex;
    align-items: center;
    margin-top: 24rpx;
  }

  .progress {
    flex: 1;
    margin: 0 24rpx;
  }

  .progress .text-action {
    margin: 0;
    padding: 0;
    justify-content: flex-start;
  }

  .photo {
    width: 124rpx;
    height: 124rpx;
  }
</style>
