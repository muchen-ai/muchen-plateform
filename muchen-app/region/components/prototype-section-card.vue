<template>
  <view class="prototype-section-card">
    <view v-if="$slots.title || $slots.action" class="prototype-section-card__header">
      <view class="prototype-section-card__title">
        <slot name="title" />
      </view>
      <view class="prototype-section-card__action">
        <slot name="action" />
      </view>
    </view>
    <view class="prototype-section-card__body">
      <slot />
    </view>
  </view>
</template>

<style lang="scss" scoped>
  .prototype-section-card {
    overflow: hidden;
    border: 1rpx solid rgba(201, 216, 234, 0.72);
    border-radius: var(--prototype-card-radius, 18rpx);
    background: #fff;
    box-shadow: var(--prototype-card-shadow, 0 10rpx 32rpx rgba(22, 67, 124, 0.08));
  }

  .prototype-section-card__header {
    display: flex;
    min-height: 82rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: space-between;
    padding: 0 24rpx;
    border-bottom: 1rpx solid #e9eef5;
  }

  .prototype-section-card__title {
    min-width: 0;
    color: #102d55;
    font-size: 29rpx;
    font-weight: 700;
  }

  .prototype-section-card__action {
    flex: none;
    color: #657994;
    font-size: 22rpx;
  }

  .prototype-section-card__body {
    min-width: 0;
  }
</style>
