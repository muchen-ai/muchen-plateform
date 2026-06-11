<!-- 装修内容组件：富文本 -->
<template>
  <view
    class="richtext"
    :style="[
      {
        marginLeft: styles.marginLeft + 'px',
        marginRight: styles.marginRight + 'px',
        marginBottom: styles.marginBottom + 'px',
        marginTop: styles.marginTop + 'px',
        padding: styles.padding + 'px',
      },
    ]"
  >
    <mp-html :content="content"></mp-html>
  </view>
</template>

<script setup>
  import { computed } from 'vue';

  const props = defineProps({
    data: {
      type: Object,
      default: {},
    },
    styles: {
      type: Object,
      default() {},
    },
  });

  const content = computed(() => props.data.content || props.data.text || '');
</script>

<style lang="scss" scoped>
  .richtext {
    width: 100%;
    height: auto;
  }
</style>
