<template>
  <view class="profile-prototype-canvas">
    <image
      class="profile-prototype-canvas__image"
      src="/static/region/profile-prototype-30.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      v-for="action in actions"
      :key="action.key"
      class="profile-prototype-hit"
      :style="action.style"
      :aria-label="action.label"
      :data-key-action="action.key"
      role="button"
      tabindex="0"
      @tap="emit('goRoute', action.url)"
      @keydown.enter.prevent="emit('goRoute', action.url)"
      @keydown.space.prevent="emit('goRoute', action.url)"
    ><text class="profile-prototype-copy">{{ action.label }}</text></view>

    <view class="profile-prototype-screenreader" role="region" aria-label="我的">
      <text>我的</text>
      <text>新星管理员</text>
      <text>区发改委 · 数据员</text>
      <text>白银市数据工作台</text>
      <text>紧急任务</text>
      <text>工业投资完成额（2026年上半年）</text>
      <text>常用服务</text>
      <text>消息中心</text>
      <text>我的填报</text>
      <text>我的收藏</text>
      <text>知识库</text>
      <text>数据权限</text>
      <text>反馈与帮助</text>
      <text>设置</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['goRoute']);
  const actions = Object.freeze([
    Object.freeze({ key: 'profile-notice', label: '消息中心', url: '/pages/region/messages', style: 'top: 1%; right: 1%; width: 17%; height: 8%;' }),
    Object.freeze({ key: 'profile-identity', label: '个人资料', url: '/pages/user/info', style: 'top: 6%; left: 3%; width: 94%; height: 11%;' }),
    Object.freeze({ key: 'urgent-report', label: '立即填报', url: '/pages/region/reporting-form', style: 'top: 24%; left: 3%; width: 94%; height: 14%;' }),
    Object.freeze({ key: 'service-messages', label: '消息中心', url: '/pages/region/messages', style: 'top: 45%; left: 3%; width: 94%; height: 6%;' }),
    Object.freeze({ key: 'service-reporting', label: '我的填报', url: '/pages/region/reporting-tasks', style: 'top: 51%; left: 3%; width: 94%; height: 6%;' }),
    Object.freeze({ key: 'service-favorites', label: '我的收藏', url: '/pages/region/indicators', style: 'top: 57%; left: 3%; width: 94%; height: 6%;' }),
    Object.freeze({ key: 'service-knowledge', label: '知识库', url: '/pages/region/news', style: 'top: 63%; left: 3%; width: 94%; height: 6%;' }),
    Object.freeze({ key: 'service-permissions', label: '数据权限', url: '/pages/region/indicators', style: 'top: 73%; left: 3%; width: 94%; height: 6%;' }),
    Object.freeze({ key: 'service-help', label: '反馈与帮助', url: '/pages/public/richtext', style: 'top: 79%; left: 3%; width: 94%; height: 6%;' }),
    Object.freeze({ key: 'service-settings', label: '设置', url: '/pages/public/setting', style: 'top: 85%; left: 3%; width: 94%; height: 6%;' }),
  ]);
</script>

<style lang="scss" scoped>
  .profile-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 2096; background: #fafbff; }
  .profile-prototype-canvas__image { display: block; width: 100%; height: 245.7209vw; }
  .profile-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .profile-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .profile-prototype-copy, .profile-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
