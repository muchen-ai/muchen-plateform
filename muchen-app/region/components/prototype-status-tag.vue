<template>
  <text class="prototype-status-tag" :class="`is-${statusTone}`">{{ label }}</text>
</template>

<script setup>
  import { computed } from 'vue';

  const props = defineProps({
    label: {
      type: String,
      required: true,
    },
    tone: {
      type: String,
      default: 'neutral',
    },
  });

  const supportedTones = Object.freeze(['neutral', 'primary', 'success', 'warning', 'danger']);
  const statusTone = computed(() =>
    supportedTones.includes(props.tone) ? props.tone : 'neutral',
  );
</script>

<style lang="scss" scoped>
  .prototype-status-tag {
    display: inline-flex;
    min-height: 40rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 5rpx 14rpx;
    border-radius: 6rpx;
    background: #eff3f7;
    color: #60728a;
    font-size: 21rpx;
    line-height: 1;
  }

  .prototype-status-tag.is-primary {
    background: #eaf2ff;
    color: #1769e8;
  }

  .prototype-status-tag.is-success {
    background: #e9f8f3;
    color: #16816e;
  }

  .prototype-status-tag.is-warning {
    background: #fff4df;
    color: #aa6810;
  }

  .prototype-status-tag.is-danger {
    background: #fff0ef;
    color: #c43e39;
  }
</style>
