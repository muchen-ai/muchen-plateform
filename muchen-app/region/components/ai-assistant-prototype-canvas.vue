<template>
  <view class="ai-assistant-prototype-canvas">
    <image
      class="ai-assistant-prototype-canvas__image"
      src="/static/region/ai-assistant-prototype-24.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="ai-assistant-prototype-hit ai-assistant-prototype-hit--evidence"
      aria-label="查看回答依据"
      role="button"
      tabindex="0"
      @tap="emit('openEvidence')"
      @keydown.enter.prevent="emit('openEvidence')"
      @keydown.space.prevent="emit('openEvidence')"
    ><text class="ai-assistant-prototype-copy">查看回答依据</text></view>

    <input
      v-model="question"
      class="ai-assistant-prototype-question"
      aria-label="输入问题"
      :maxlength="200"
      confirm-type="send"
      @confirm="emit('submitQuestion', question)"
    />
    <view
      class="ai-assistant-prototype-hit ai-assistant-prototype-hit--send"
      aria-label="发送问题"
      role="button"
      tabindex="0"
      @tap="emit('submitQuestion', question)"
      @keydown.enter.prevent="emit('submitQuestion', question)"
      @keydown.space.prevent="emit('submitQuestion', question)"
    ><text class="ai-assistant-prototype-copy">发送问题</text></view>

    <view
      class="ai-assistant-prototype-hit ai-assistant-prototype-hit--indicator"
      aria-label="询问指标分析"
      role="button"
      tabindex="0"
      @tap="emit('openQuestion', '白银市上半年GDP表现如何？', 'indicator-answer')"
      @keydown.enter.prevent="emit('openQuestion', '白银市上半年GDP表现如何？', 'indicator-answer')"
      @keydown.space.prevent="emit('openQuestion', '白银市上半年GDP表现如何？', 'indicator-answer')"
    ><text class="ai-assistant-prototype-copy">询问指标分析</text></view>
    <view
      class="ai-assistant-prototype-hit ai-assistant-prototype-hit--trend"
      aria-label="询问趋势对比"
      role="button"
      tabindex="0"
      @tap="emit('openQuestion', '本月规上工业与固定投资趋势', 'indicator-answer')"
      @keydown.enter.prevent="emit('openQuestion', '本月规上工业与固定投资趋势', 'indicator-answer')"
      @keydown.space.prevent="emit('openQuestion', '本月规上工业与固定投资趋势', 'indicator-answer')"
    ><text class="ai-assistant-prototype-copy">询问趋势对比</text></view>
    <view
      class="ai-assistant-prototype-hit ai-assistant-prototype-hit--risk"
      aria-label="询问风险研判"
      role="button"
      tabindex="0"
      @tap="emit('openQuestion', 'PM2.5环比异常的可能原因', 'indicator-answer')"
      @keydown.enter.prevent="emit('openQuestion', 'PM2.5环比异常的可能原因', 'indicator-answer')"
      @keydown.space.prevent="emit('openQuestion', 'PM2.5环比异常的可能原因', 'indicator-answer')"
    ><text class="ai-assistant-prototype-copy">询问风险研判</text></view>
    <view
      class="ai-assistant-prototype-hit ai-assistant-prototype-hit--policy"
      aria-label="询问政策问答"
      role="button"
      tabindex="0"
      @tap="emit('openQuestion', '数据共享责任部门有哪些更新要求？', 'policy-answer')"
      @keydown.enter.prevent="emit('openQuestion', '数据共享责任部门有哪些更新要求？', 'policy-answer')"
      @keydown.space.prevent="emit('openQuestion', '数据共享责任部门有哪些更新要求？', 'policy-answer')"
    ><text class="ai-assistant-prototype-copy">询问政策问答</text></view>

    <view
      class="ai-assistant-prototype-hit ai-assistant-prototype-hit--clear"
      aria-label="清空最近提问"
      role="button"
      tabindex="0"
      @tap="emit('clearRecent')"
      @keydown.enter.prevent="emit('clearRecent')"
      @keydown.space.prevent="emit('clearRecent')"
    ><text class="ai-assistant-prototype-copy">清空最近提问</text></view>

    <view class="ai-assistant-prototype-screenreader" role="region" aria-label="AI问数首页">
      <text>AI问数</text>
      <text>你好，想了解哪些数据？</text>
      <text>你可以这样问</text>
      <text>指标分析</text>
      <text>政策问答</text>
      <text>最近提问</text>
      <text>哪个行业对GDP增长贡献最大？</text>
    </view>
  </view>
</template>

<script setup>
  import { ref } from 'vue';

  const emit = defineEmits(['openEvidence', 'submitQuestion', 'openQuestion', 'clearRecent']);
  const question = ref('');
</script>

<style lang="scss" scoped>
  .ai-assistant-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1897; background: #f8faff; }
  .ai-assistant-prototype-canvas__image { display: block; width: 100%; height: 222.3916vw; }
  .ai-assistant-prototype-hit, .ai-assistant-prototype-question { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .ai-assistant-prototype-hit--evidence { top: 2%; right: 3%; width: 18%; height: 5%; }
  .ai-assistant-prototype-question { top: 26.2%; left: 7.7%; width: 75%; height: 4.8%; border: 0; background: transparent; color: transparent; caret-color: transparent; }
  .ai-assistant-prototype-hit--send { top: 26.2%; right: 4%; width: 12%; height: 4.8%; }
  .ai-assistant-prototype-hit--indicator { top: 42%; left: 4%; width: 45%; height: 13%; }
  .ai-assistant-prototype-hit--trend { top: 42%; left: 51%; width: 45%; height: 13%; }
  .ai-assistant-prototype-hit--risk { top: 56.5%; left: 4%; width: 45%; height: 13%; }
  .ai-assistant-prototype-hit--policy { top: 56.5%; left: 51%; width: 45%; height: 13%; }
  .ai-assistant-prototype-hit--clear { top: 72.2%; right: 4%; width: 15%; height: 4%; }
  .ai-assistant-prototype-hit:focus-visible, .ai-assistant-prototype-question:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .ai-assistant-prototype-copy, .ai-assistant-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
