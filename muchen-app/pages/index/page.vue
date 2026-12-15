<template>
  <s-layout title="搜索功能" :bgStyle="{ color: 'var(--ui-BG)' }" :onShareAppMessage="false">
    <view class="s-root-page">
      <input
        v-model="keyword"
        class="search"
        placeholder="搜索功能"
        confirm-type="search"
        :focus="!keyword"
      />
      <view v-if="matches.length" class="s-root-list">
        <s-menu-row
          v-for="item in matches"
          :key="item.path"
          :title="item.title"
          :icon="item.icon"
          @select="sheep.$router.go(item.path)"
        />
      </view>
      <view v-else class="empty">没有找到相关功能，试试其他关键词</view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { feedbackEnabled } from '@/sheep/config';

  const keyword = ref('');
  const entries = [
    { title: '个人资料', icon: 'person', path: '/pages/user/info', keywords: '编辑昵称 手机号' },
    { title: '系统设置', icon: 'gear', path: '/pages/public/setting', keywords: '关于我们 用户协议 隐私政策 退出登录' },
  ];
  if (feedbackEnabled) {
    entries.push(
      { title: '提交反馈', icon: 'compose', path: '/pages/feedback/create', keywords: '建议 问题' },
      { title: '我的反馈', icon: 'chatboxes', path: '/pages/feedback/list', keywords: '回复 进度' },
    );
  }
  const matches = computed(() => entries.filter((entry) =>
    (entry.title + ' ' + entry.keywords).includes(keyword.value.trim()),
  ));

  onLoad((options) => {
    keyword.value = options.keyword || '';
    // #ifdef MP
    keyword.value = sheep.$router.decodeParam(keyword.value);
    // #endif
  });
</script>

<style lang="scss" scoped>
  .search {
    border: 1px solid var(--ui-Line);
    border-radius: 12rpx;
    min-height: 44px;
    margin: 32rpx 0;
    padding: 0 24rpx;
    font-size: 30rpx;
  }
  .empty {
    font-size: 28rpx;
    color: var(--ui-TC-1);
  }
</style>
