<template>
  <view class="disposed-alert-prototype-canvas">
    <image
      class="disposed-alert-prototype-canvas__image"
      src="/static/region/disposed-alert-prototype-23.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view class="disposed-alert-prototype-hit disposed-alert-prototype-hit--back" aria-label="返回" role="button" tabindex="0" @tap="emit('back')" @keydown.enter.prevent="emit('back')" @keydown.space.prevent="emit('back')"><text class="disposed-alert-prototype-copy">返回</text></view>
    <view class="disposed-alert-prototype-hit disposed-alert-prototype-hit--all" aria-label="全部预警 31" role="button" tabindex="0" @tap="emit('selectTab', 'all')" @keydown.enter.prevent="emit('selectTab', 'all')" @keydown.space.prevent="emit('selectTab', 'all')"><text class="disposed-alert-prototype-copy">全部预警 31</text></view>
    <view class="disposed-alert-prototype-hit disposed-alert-prototype-hit--urgent" aria-label="紧急 0" role="button" tabindex="0" @tap="emit('selectTab', 'urgent')" @keydown.enter.prevent="emit('selectTab', 'urgent')" @keydown.space.prevent="emit('selectTab', 'urgent')"><text class="disposed-alert-prototype-copy">紧急 0</text></view>
    <view class="disposed-alert-prototype-hit disposed-alert-prototype-hit--high" aria-label="较高 5" role="button" tabindex="0" @tap="emit('selectTab', 'high')" @keydown.enter.prevent="emit('selectTab', 'high')" @keydown.space.prevent="emit('selectTab', 'high')"><text class="disposed-alert-prototype-copy">较高 5</text></view>
    <view class="disposed-alert-prototype-hit disposed-alert-prototype-hit--attention" aria-label="关注 26" role="button" tabindex="0" @tap="emit('selectTab', 'watch')" @keydown.enter.prevent="emit('selectTab', 'watch')" @keydown.space.prevent="emit('selectTab', 'watch')"><text class="disposed-alert-prototype-copy">关注 26</text></view>

    <view class="disposed-alert-prototype-hit disposed-alert-prototype-hit--one" aria-label="查看处置进度固定资产投资增长率连续回落" role="button" tabindex="0" @tap="emit('openAlert', 'fixed-asset-investment')" @keydown.enter.prevent="emit('openAlert', 'fixed-asset-investment')" @keydown.space.prevent="emit('openAlert', 'fixed-asset-investment')"><text class="disposed-alert-prototype-copy">查看处置进度固定资产投资增长率连续回落</text></view>
    <view class="disposed-alert-prototype-hit disposed-alert-prototype-hit--two" aria-label="查看并处置招商资金到位率低于序时进度" role="button" tabindex="0" @tap="emit('openAlert', 'investment-arrival')" @keydown.enter.prevent="emit('openAlert', 'investment-arrival')" @keydown.space.prevent="emit('openAlert', 'investment-arrival')"><text class="disposed-alert-prototype-copy">查看并处置招商资金到位率低于序时进度</text></view>
    <view class="disposed-alert-prototype-hit disposed-alert-prototype-hit--three" aria-label="查看并处置PM2.5月均浓度环比上升" role="button" tabindex="0" @tap="emit('openAlert', 'pm25-monthly')" @keydown.enter.prevent="emit('openAlert', 'pm25-monthly')" @keydown.space.prevent="emit('openAlert', 'pm25-monthly')"><text class="disposed-alert-prototype-copy">查看并处置PM2.5月均浓度环比上升</text></view>
    <view class="disposed-alert-prototype-hit disposed-alert-prototype-hit--four" aria-label="查看并处置12345热点诉求连续三日上升" role="button" tabindex="0" @tap="emit('openAlert', 'hotline-appeals')" @keydown.enter.prevent="emit('openAlert', 'hotline-appeals')" @keydown.space.prevent="emit('openAlert', 'hotline-appeals')"><text class="disposed-alert-prototype-copy">查看并处置12345热点诉求连续三日上升</text></view>

    <view class="disposed-alert-prototype-screenreader" role="region" aria-label="处置后预警列表">
      <text>较处置前减少1条</text>
      <text>紧急风险已转入处置，当前重点关注招商到位率与空气质量。</text>
      <text>处理中</text>
      <text>查看处置进度</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back', 'selectTab', 'openAlert']);
</script>

<style lang="scss" scoped>
  .disposed-alert-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 2087; background: #fafbff; }
  .disposed-alert-prototype-canvas__image { display: block; width: 100%; height: 244.6659vw; }
  .disposed-alert-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .disposed-alert-prototype-hit--back { top: 1.1%; left: 3.5%; width: 11%; height: 4.9%; }
  .disposed-alert-prototype-hit--all { top: 22%; left: 3%; width: 23%; height: 4.5%; }
  .disposed-alert-prototype-hit--urgent { top: 22%; left: 26%; width: 23%; height: 4.5%; }
  .disposed-alert-prototype-hit--high { top: 22%; left: 49%; width: 23%; height: 4.5%; }
  .disposed-alert-prototype-hit--attention { top: 22%; left: 72%; width: 25%; height: 4.5%; }
  .disposed-alert-prototype-hit--one { top: 32%; left: 3.5%; width: 93%; height: 14%; }
  .disposed-alert-prototype-hit--two { top: 47%; left: 3.5%; width: 93%; height: 14%; }
  .disposed-alert-prototype-hit--three { top: 62%; left: 3.5%; width: 93%; height: 14%; }
  .disposed-alert-prototype-hit--four { top: 77%; left: 3.5%; width: 93%; height: 14%; }
  .disposed-alert-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .disposed-alert-prototype-copy, .disposed-alert-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
