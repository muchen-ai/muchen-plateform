<template>
  <view class="department-detail-prototype-canvas">
    <image
      class="department-detail-prototype-canvas__image"
      src="/static/region/department-detail-prototype-07.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="department-detail-prototype-hit department-detail-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="department-detail-prototype-copy">返回</text></view>
    <view
      class="department-detail-prototype-hit department-detail-prototype-hit--subscribe"
      aria-label="订阅更新"
      role="button"
      tabindex="0"
      @tap="emit('subscribe')"
      @keydown.enter.prevent="emit('subscribe')"
      @keydown.space.prevent="emit('subscribe')"
    ><text class="department-detail-prototype-copy">订阅更新</text></view>

    <view class="department-detail-prototype-screenreader" role="region" aria-label="市统计局部门详情">
      <text>市统计局，27条责任项，部门数据资产画像。</text>
    </view>
    <view
      v-for="(category, index) in fixture.categories"
      :key="category.key"
      :class="[
        'department-detail-prototype-hit',
        'department-detail-prototype-hit--category',
        `department-detail-prototype-hit--category-${index + 1}`,
      ]"
      :aria-label="`查看${category.name}`"
      role="button"
      tabindex="0"
      @tap="emit('openCategory', category)"
      @keydown.enter.prevent="emit('openCategory', category)"
      @keydown.space.prevent="emit('openCategory', category)"
    ><text class="department-detail-prototype-copy">{{ category.name }}</text></view>
    <view
      v-for="(item, index) in fixture.updates"
      :key="item.code"
      :class="['department-detail-prototype-hit', 'department-detail-prototype-hit--update']"
      :style="{ top: `${53.85 + index * 7.18}%` }"
      :aria-label="`查看${item.name}`"
      role="button"
      tabindex="0"
      @tap="emit('openUpdate', item)"
      @keydown.enter.prevent="emit('openUpdate', item)"
      @keydown.space.prevent="emit('openUpdate', item)"
    ><text class="department-detail-prototype-copy">{{ item.name }}</text></view>
  </view>
</template>

<script setup>
  defineProps({
    fixture: { type: Object, required: true },
  });

  const emit = defineEmits(['back', 'subscribe', 'openCategory', 'openUpdate']);
</script>

<style lang="scss" scoped>
  .department-detail-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1935;
    background: #f8f9fc;
  }

  .department-detail-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 226.8464vw;
  }

  .department-detail-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .department-detail-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .department-detail-prototype-copy,
  .department-detail-prototype-screenreader {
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

  .department-detail-prototype-hit--back {
    top: 1.05%;
    left: 2.2%;
    width: 15%;
    height: 6%;
  }

  .department-detail-prototype-hit--subscribe {
    top: 12.2%;
    right: 4.2%;
    width: 20%;
    height: 4.2%;
  }

  .department-detail-prototype-hit--category {
    width: 45.2%;
    height: 6.45%;
  }

  .department-detail-prototype-hit--category-1,
  .department-detail-prototype-hit--category-3 {
    left: 3.1%;
  }

  .department-detail-prototype-hit--category-2,
  .department-detail-prototype-hit--category-4 {
    right: 3.1%;
  }

  .department-detail-prototype-hit--category-1,
  .department-detail-prototype-hit--category-2 {
    top: 34.5%;
  }

  .department-detail-prototype-hit--category-3,
  .department-detail-prototype-hit--category-4 {
    top: 40.95%;
  }

  .department-detail-prototype-hit--update {
    left: 3.1%;
    width: 93.8%;
    height: 7.18%;
  }
</style>
