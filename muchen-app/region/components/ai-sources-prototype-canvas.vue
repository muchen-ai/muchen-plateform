<template>
  <view class="ai-sources-prototype-canvas">
    <image
      class="ai-sources-prototype-canvas__image"
      src="/static/region/ai-sources-prototype-28.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="ai-sources-prototype-hit ai-sources-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="ai-sources-prototype-copy">返回</text></view>
    <view
      v-for="source in sourceButtons"
      :key="source.id"
      class="ai-sources-prototype-hit ai-sources-prototype-hit--source"
      :style="{ top: `${source.top}%` }"
      :aria-label="`查看依据 ${source.title}`"
      role="button"
      tabindex="0"
      @tap="emit('openSource', source.id)"
      @keydown.enter.prevent="emit('openSource', source.id)"
      @keydown.space.prevent="emit('openSource', source.id)"
    ><text class="ai-sources-prototype-copy">查看依据 {{ source.title }}</text></view>

    <view class="ai-sources-prototype-screenreader" role="region" aria-label="AI问数回答依据">
      <text>回答依据</text>
      <text>可追溯的数据与知识来源</text>
      <text>可信度96%</text>
      <text>本次回答引用6条依据</text>
      <text>地区生产总值（2026年上半年）</text>
      <text>白银市2026年上半年经济运行分析</text>
      <text>地区生产总值核算制度</text>
      <text>权限与脱敏说明</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['goBack', 'openSource']);
  const sourceButtons = Object.freeze([
    Object.freeze({ id: 'gdp', title: '地区生产总值（2026年上半年）', top: 18.2 }),
    Object.freeze({ id: 'industry-structure', title: '三次产业增加值及增速', top: 29.3 }),
    Object.freeze({ id: 'industrial-value-added', title: '规模以上工业增加值增速', top: 40.4 }),
    Object.freeze({ id: 'fixed-asset-investment', title: '固定资产投资增长率', top: 51.5 }),
    Object.freeze({ id: 'economic-analysis', title: '白银市2026年上半年经济运行分析', top: 62.6 }),
    Object.freeze({ id: 'gdp-accounting', title: '地区生产总值核算制度', top: 73.7 }),
  ]);
</script>

<style lang="scss" scoped>
  .ai-sources-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #f9fafe; }
  .ai-sources-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .ai-sources-prototype-hit { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .ai-sources-prototype-hit--back { top: 0; left: 0; width: 15%; height: 8%; }
  .ai-sources-prototype-hit--source { left: 3%; width: 94%; height: 11.1%; }
  .ai-sources-prototype-hit:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .ai-sources-prototype-copy, .ai-sources-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
