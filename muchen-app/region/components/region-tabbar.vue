<template>
  <view class="region-tabbar" aria-label="底部导航">
    <view
      v-for="item in REGION_TABBAR_ITEMS"
      :key="item.url"
      class="region-tabbar__item"
      :class="{ 'is-active': item.url === activePath }"
      role="button"
      tabindex="0"
      :aria-current="item.url === activePath ? 'page' : undefined"
      :aria-label="item.text"
      @tap="go(item.url)"
      @keydown.enter.stop.prevent="go(item.url)"
      @keydown.space.stop.prevent="go(item.url)"
    >
      <uni-icons :type="iconType(item)" size="21" :color="item.url === activePath ? '#1769e8' : '#7b8798'" />
      <text>{{ item.text }}</text>
    </view>
  </view>
</template>

<script setup>
  import sheep from '@/sheep';
  import { REGION_TABBAR_ITEMS } from '@/region/shared/app-config';

  const props = defineProps({
    activePath: {
      type: String,
      required: true,
    },
  });

  const iconType = (item) => (item.icon === 'home' ? 'home-filled' : item.icon);
  const go = (url) => {
    if (url !== props.activePath) sheep.$router.go(url);
  };
</script>

<style lang="scss" scoped>
  .region-tabbar {
    position: fixed;
    z-index: 1000;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    min-height: 58px;
    box-sizing: border-box;
    padding-bottom: env(safe-area-inset-bottom);
    border-top: 1px solid rgba(222, 229, 241, 0.92);
    background: rgba(255, 255, 255, 0.96);
    box-shadow: 0 -8px 22px rgba(27, 54, 94, 0.08);
    backdrop-filter: blur(10px);
  }

  .region-tabbar__item {
    display: flex;
    min-height: 58px;
    flex: 1;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    color: #7b8798;
    font-size: 11px;
    line-height: 1;
  }

  .region-tabbar__item.is-active {
    color: #1769e8;
    font-weight: 700;
  }

  .region-tabbar__item:focus-visible {
    outline: 2px solid rgba(30, 111, 255, 0.92);
    outline-offset: -3px;
  }
</style>
