<template>
  <view class="indicator-search-empty">
    <view class="indicator-search-empty__illustration" aria-hidden="true">
      <canvas
        id="dataSearchEmptyIcon"
        canvas-id="dataSearchEmptyIcon"
        class="indicator-search-empty__icon"
      />
    </view>

    <text class="indicator-search-empty__title">{{ state.title }}</text>
    <text class="indicator-search-empty__description">{{ state.description }}</text>

    <view
      class="indicator-search-empty__action"
      aria-label="清空搜索"
      role="button"
      tabindex="0"
      @tap="clearSearch"
      @keydown.enter.prevent="clearSearch"
      @keydown.space.prevent="clearSearch"
    >
      <text>{{ state.actionLabel }}</text>
      <canvas
        id="dataSearchEmptyArrow"
        canvas-id="dataSearchEmptyArrow"
        class="indicator-search-empty__arrow"
        aria-hidden="true"
      />
    </view>
  </view>
</template>

<script setup>
  defineProps({
    state: {
      type: Object,
      required: true,
    },
  });

  const emit = defineEmits(['clear']);
  const clearSearch = () => emit('clear');
</script>

<style lang="scss" scoped>
  .indicator-search-empty {
    display: flex;
    align-items: center;
    padding-top: 298rpx;
    flex-direction: column;
  }

  .indicator-search-empty__illustration {
    display: flex;
    width: 176rpx;
    height: 176rpx;
    align-items: center;
    justify-content: center;
    border-radius: 48rpx;
    background: #edf3fa;
  }

  .indicator-search-empty__icon {
    width: 76rpx;
    height: 76rpx;
  }

  .indicator-search-empty__title {
    margin-top: 37rpx;
    color: #0a2142;
    font-size: 34px;
    font-weight: 600;
    line-height: 48px;
  }

  .indicator-search-empty__description {
    margin-top: 9rpx;
    color: #697181;
    font-size: 22px;
    line-height: 32px;
  }

  .indicator-search-empty__action {
    display: flex;
    width: 218rpx;
    height: 80rpx;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    margin-top: 31rpx;
    border: 2rpx solid #2568e9;
    border-radius: 13rpx;
    color: #2568e9;
    font-size: 28px;
    font-weight: 600;
    line-height: 36px;
  }

  .indicator-search-empty__arrow {
    width: 40rpx;
    height: 32rpx;
    margin-left: 18rpx;
  }
</style>
