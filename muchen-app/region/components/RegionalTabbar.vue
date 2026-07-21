<template>
  <view class="tabbar safe-bottom">
    <view v-for="item in items" :key="item.path" class="tabbar-item" :class="{ active: active === item.key }" @tap="go(item.path)">
      <uni-icons :type="item.icon" size="21" :color="active === item.key ? '#1769e8' : '#7890ad'" />
      <text>{{ item.label }}</text>
    </view>
  </view>
</template>

<script setup>
  defineProps({ active: { type: String, required: true } });
  const items = [
    { key: 'overview', label: '总览', icon: 'home', path: '/pages/index/index' },
    { key: 'indicators', label: '指标', icon: 'list', path: '/pages/region/indicators' },
    { key: 'alerts', label: '预警', icon: 'notification', path: '/pages/region/alerts' },
    { key: 'assistant', label: '问数', icon: 'chat', path: '/pages/region/assistant' },
    { key: 'profile', label: '我的', icon: 'person', path: '/pages/region/profile' },
  ];
  const go = (path) => uni.reLaunch({ url: path });
</script>

<style lang="scss" scoped>
.tabbar { position: fixed; z-index: 20; right: 0; bottom: 0; left: 0; display: flex; height: 112rpx; box-sizing: content-box; border-top: 1rpx solid #e6edf6; background: rgba(255,255,255,.97); }
.safe-bottom { padding-bottom: env(safe-area-inset-bottom); }
.tabbar-item { display: flex; flex: 1; align-items: center; justify-content: center; flex-direction: column; gap: 6rpx; color: #7890ad; font-size: 22rpx; }
.tabbar-item.active { color: #1769e8; font-weight: 700; }
</style>
