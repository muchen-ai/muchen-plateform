<template>
  <view class="department-category-prototype-canvas">
    <image
      class="department-category-prototype-canvas__image"
      src="/static/region/department-category-prototype-08.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="department-category-prototype-hit department-category-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="department-category-prototype-copy">返回</text></view>

    <view class="department-category-prototype-screenreader" role="region" aria-label="宏观经济部门子分类">
      <text>宏观经济，数据完整度98.6%，重点指标与更新规则。</text>
    </view>
    <view
      v-for="(filter, index) in fixture.filters"
      :key="filter.key"
      :class="['department-category-prototype-hit', 'department-category-prototype-hit--filter']"
      :style="{ left: `${3.1 + index * 14.7}%` }"
      :aria-label="`筛选${filter.label}指标`"
      :aria-pressed="filter.key === 'all'"
      role="button"
      tabindex="0"
      @tap="emit('selectFilter', filter.key)"
      @keydown.enter.prevent="emit('selectFilter', filter.key)"
      @keydown.space.prevent="emit('selectFilter', filter.key)"
    ><text class="department-category-prototype-copy">{{ filter.label }}</text></view>
    <view
      v-for="(item, index) in fixture.indicators"
      :key="item.code"
      :class="['department-category-prototype-hit', 'department-category-prototype-hit--indicator']"
      :style="{ top: `${27.15 + index * 7.52}%` }"
      :aria-label="`查看${item.name}`"
      role="button"
      tabindex="0"
      @tap="emit('openIndicator', item)"
      @keydown.enter.prevent="emit('openIndicator', item)"
      @keydown.space.prevent="emit('openIndicator', item)"
    ><text class="department-category-prototype-copy">{{ item.name }}</text></view>
  </view>
</template>

<script setup>
  defineProps({
    fixture: { type: Object, required: true },
  });

  const emit = defineEmits(['back', 'selectFilter', 'openIndicator']);
</script>

<style lang="scss" scoped>
  .department-category-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1845;
    background: #f8f9fc;
  }

  .department-category-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .department-category-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .department-category-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .department-category-prototype-copy,
  .department-category-prototype-screenreader {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    opacity: 0;
    pointer-events: none;
    white-space: nowrap;
  }

  .department-category-prototype-hit--back {
    top: 1.05%;
    left: 2.2%;
    width: 15%;
    height: 6%;
  }

  .department-category-prototype-hit--filter {
    top: 22.1%;
    width: 13.6%;
    height: 3.5%;
  }

  .department-category-prototype-hit--indicator {
    left: 3.1%;
    width: 93.8%;
    height: 7.52%;
  }
</style>
