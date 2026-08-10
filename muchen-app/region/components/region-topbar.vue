<template>
  <view class="region-topbar" :class="{ 'is-light': isLight }">
    <view class="region-topbar__brand">
      <image class="region-topbar__logo" src="/static/logo.png" mode="aspectFit" />
      <text class="region-topbar__name">区域智能问数</text>
    </view>
    <view class="region-topbar__actions">
      <view class="region-topbar__city">
        <text>兰州市</text>
        <uni-icons type="down" size="9" :color="isLight ? '#647a93' : '#d7e6ff'" />
      </view>
      <view class="region-topbar__divider"></view>
      <picker mode="date" fields="month" :value="periodValue" @change="changePeriod">
        <view class="region-topbar__period">{{ periodLabel }}</view>
      </picker>
      <view class="region-topbar__notice" @tap="$emit('notice')">
        <uni-icons type="notification" size="20" :color="isLight ? '#1769e8' : '#ffffff'" />
        <view v-if="showNoticeDot" class="region-topbar__notice-dot"></view>
      </view>
    </view>
  </view>
</template>

<script setup>
  import { computed } from 'vue';

  const props = defineProps({
    periodValue: {
      type: String,
      default: '2026-06',
    },
    showNoticeDot: {
      type: Boolean,
      default: true,
    },
    tone: {
      type: String,
      default: 'dark',
      validator: (value) => ['dark', 'light'].includes(value),
    },
  });

  const emit = defineEmits(['period-change', 'notice']);
  const isLight = computed(() => props.tone === 'light');
  const periodLabel = computed(() => {
    const [year, month] = String(props.periodValue || '').split('-');
    return year && month ? `${year}年${Number(month)}月` : props.periodValue;
  });
  const changePeriod = (event) => emit('period-change', event?.detail?.value || props.periodValue);
</script>

<style lang="scss" scoped>
  .region-topbar {
    position: relative;
    z-index: 20;
    display: flex;
    height: 96rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: space-between;
    padding: env(safe-area-inset-top) 24rpx 0;
    background: linear-gradient(112deg, #062756 0%, #072c64 56%, #0a387d 100%);
    color: #fff;
  }

  .region-topbar__brand,
  .region-topbar__actions,
  .region-topbar__city,
  .region-topbar__notice {
    display: flex;
    align-items: center;
  }

  .region-topbar__brand {
    min-width: 0;
  }

  .region-topbar__logo {
    width: 54rpx;
    height: 54rpx;
    flex: none;
  }

  .region-topbar__name {
    margin-left: 9rpx;
    color: #fff;
    font-size: 25rpx;
    font-weight: 720;
    white-space: nowrap;
  }

  .region-topbar__actions {
    gap: 12rpx;
    color: #d7e6ff;
    font-size: 18rpx;
  }

  .region-topbar__city {
    gap: 4rpx;
    white-space: nowrap;
  }

  .region-topbar__divider {
    width: 1rpx;
    height: 24rpx;
    background: rgba(202, 223, 255, 0.32);
  }

  .region-topbar__period {
    white-space: nowrap;
  }

  .region-topbar__notice {
    position: relative;
    justify-content: center;
    width: 36rpx;
    height: 44rpx;
  }

  .region-topbar__notice-dot {
    position: absolute;
    top: 2rpx;
    right: 0;
    width: 10rpx;
    height: 10rpx;
    border: 2rpx solid #0a3678;
    border-radius: 50%;
    background: #ff574d;
  }

  .region-topbar.is-light {
    border-bottom: 1rpx solid #dde5f1;
    background: linear-gradient(135deg, #f7fbff 0%, #eaf4ff 55%, #f6fbff 100%);
    color: #102b4d;
    box-shadow: 0 5rpx 18rpx rgba(29, 77, 132, 0.06);
  }

  .region-topbar.is-light .region-topbar__name {
    color: #102b4d;
  }

  .region-topbar.is-light .region-topbar__actions {
    color: #647a93;
  }

  .region-topbar.is-light .region-topbar__divider {
    background: #cbd9e8;
  }

  .region-topbar.is-light .region-topbar__notice-dot {
    border-color: #eef7ff;
    background: #e15b64;
  }
</style>
