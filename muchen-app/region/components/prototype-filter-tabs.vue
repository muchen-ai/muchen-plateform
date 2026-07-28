<template>
  <view class="prototype-filter-tabs" role="tablist">
    <view
      v-for="item in items"
      :key="item.value"
      class="prototype-filter-tabs__item"
      :class="{ 'is-active': item.value === modelValue }"
      role="tab"
      :aria-selected="item.value === modelValue"
      @tap="selectItem(item.value)"
    >
      <text>{{ item.label }}</text>
      <text v-if="item.count !== undefined" class="prototype-filter-tabs__count">
        ({{ item.count }})
      </text>
    </view>
  </view>
</template>

<script setup>
  defineProps({
    modelValue: {
      type: String,
      required: true,
    },
    items: {
      type: Array,
      default: () => [],
    },
  });

  const emit = defineEmits(['update:modelValue', 'change']);
  const selectItem = (value) => {
    emit('update:modelValue', value);
    emit('change', value);
  };
</script>

<style lang="scss" scoped>
  .prototype-filter-tabs {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    min-height: 78rpx;
    border: 1rpx solid #dce6f1;
    border-radius: 12rpx;
    background: #fff;
  }

  .prototype-filter-tabs__item {
    position: relative;
    display: flex;
    min-width: 0;
    align-items: center;
    justify-content: center;
    color: #52657d;
    font-size: 23rpx;
  }

  .prototype-filter-tabs__item.is-active {
    color: var(--prototype-primary-blue, #1769e8);
    font-weight: 650;
  }

  .prototype-filter-tabs__item.is-active::after {
    position: absolute;
    right: 28%;
    bottom: 0;
    left: 28%;
    height: 4rpx;
    border-radius: 4rpx 4rpx 0 0;
    background: var(--prototype-primary-blue, #1769e8);
    content: '';
  }

  .prototype-filter-tabs__count {
    margin-left: 5rpx;
  }
</style>
