<!-- 网页加载 -->
<template>
  <view>
    <web-view :src="url" />
  </view>
</template>

<script setup>
  import { onLoad } from '@dcloudio/uni-app';
  import { ref } from 'vue';
  import sheep from '@/sheep';

  const url = ref('');
  onLoad((options) => {
    const raw = options.url || '';
    const target = /^https?:/i.test(raw) ? raw : sheep.$router.decodeParam(raw);
    if (/^https?:\/\//i.test(target)) url.value = target;
    else sheep.$router.back();
  });
</script>

<style lang="scss" scoped></style>
