<!-- 富文本展示 -->
<template>
  <s-layout :bgStyle="{ color: '#FFF' }" :title="state.title" class="set-wrap">
    <view class="ss-p-30 richtext">
      <text v-if="isDocument" class="document">
        {{ documents[state.title] || '当前应用尚未提供正文。' }}
      </text>
      <mp-html v-else-if="state.content" :content="state.content" />
      <text v-else>暂无内容</text>
    </view>
  </s-layout>
</template>

<script setup>
  import { onLoad } from '@dcloudio/uni-app';
  import { computed, reactive } from 'vue';
  import sheep from '@/sheep';

  const documents = computed(() => sheep.$store('app').documents);

  const state = reactive({
    title: '',
    content: '',
  });

  const isDocument = computed(() => Object.prototype.hasOwnProperty.call(documents.value, state.title));

  onLoad((options) => {
    state.title = sheep.$router.decodeParam(options.title || '富文本');
    state.content = sheep.$router.decodeParam(options.content || '');
    uni.setNavigationBarTitle({
      title: state.title,
    });
  });
</script>

<style lang="scss" scoped>
  .document {
    white-space: pre-wrap;
    line-height: 1.8;
    overflow-wrap: anywhere;
  }

  :deep() {
    image {
      display: block;
    }
  }
</style>
