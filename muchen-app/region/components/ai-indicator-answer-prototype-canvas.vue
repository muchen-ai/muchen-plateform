<template>
  <view class="ai-indicator-answer-prototype-canvas">
    <image
      class="ai-indicator-answer-prototype-canvas__image"
      src="/static/region/ai-indicator-answer-prototype-25.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="ai-indicator-answer-prototype-hit ai-indicator-answer-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="ai-indicator-answer-prototype-copy">返回</text></view>
    <view
      class="ai-indicator-answer-prototype-hit ai-indicator-answer-prototype-hit--evidence"
      aria-label="查看回答依据"
      role="button"
      tabindex="0"
      @tap="emit('openEvidence')"
      @keydown.enter.prevent="emit('openEvidence')"
      @keydown.space.prevent="emit('openEvidence')"
    ><text class="ai-indicator-answer-prototype-copy">查看回答依据</text></view>
    <view
      class="ai-indicator-answer-prototype-hit ai-indicator-answer-prototype-hit--industry"
      aria-label="继续追问：哪个行业贡献最大？"
      role="button"
      tabindex="0"
      @tap="emit('openFollowUp', '哪个行业贡献最大？')"
      @keydown.enter.prevent="emit('openFollowUp', '哪个行业贡献最大？')"
      @keydown.space.prevent="emit('openFollowUp', '哪个行业贡献最大？')"
    ><text class="ai-indicator-answer-prototype-copy">继续追问：哪个行业贡献最大？</text></view>
    <view
      class="ai-indicator-answer-prototype-hit ai-indicator-answer-prototype-hit--year-over-year"
      aria-label="继续追问：与去年同期相比有哪些变化？"
      role="button"
      tabindex="0"
      @tap="emit('openFollowUp', '与去年同期相比有哪些变化？')"
      @keydown.enter.prevent="emit('openFollowUp', '与去年同期相比有哪些变化？')"
      @keydown.space.prevent="emit('openFollowUp', '与去年同期相比有哪些变化？')"
    ><text class="ai-indicator-answer-prototype-copy">继续追问：与去年同期相比有哪些变化？</text></view>

    <input
      v-model="question"
      class="ai-indicator-answer-prototype-question"
      aria-label="继续追问"
      :maxlength="200"
      confirm-type="send"
      @confirm="emit('submitFollowUp', question)"
    />
    <view
      class="ai-indicator-answer-prototype-hit ai-indicator-answer-prototype-hit--send"
      aria-label="发送追问"
      role="button"
      tabindex="0"
      @tap="emit('submitFollowUp', question)"
      @keydown.enter.prevent="emit('submitFollowUp', question)"
      @keydown.space.prevent="emit('submitFollowUp', question)"
    ><text class="ai-indicator-answer-prototype-copy">发送追问</text></view>

    <view class="ai-indicator-answer-prototype-screenreader" role="region" aria-label="AI问数指标分析回答">
      <text>AI问数</text>
      <text>白银市上半年GDP表现如何？</text>
      <text>综合结论</text>
      <text>可信度96%</text>
      <text>1,258.4亿</text>
      <text>查看 6 条回答依据</text>
      <text>继续追问</text>
    </view>
  </view>
</template>

<script setup>
  import { ref } from 'vue';

  const emit = defineEmits(['goBack', 'openEvidence', 'openFollowUp', 'submitFollowUp']);
  const question = ref('');
</script>

<style lang="scss" scoped>
  .ai-indicator-answer-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #fafbff; }
  .ai-indicator-answer-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .ai-indicator-answer-prototype-hit, .ai-indicator-answer-prototype-question { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .ai-indicator-answer-prototype-hit--back { top: 0; left: 0; width: 15%; height: 8%; }
  .ai-indicator-answer-prototype-hit--evidence { top: 54.8%; left: 15%; width: 70%; height: 5%; }
  .ai-indicator-answer-prototype-hit--industry { top: 64.6%; left: 10%; width: 38%; height: 6%; }
  .ai-indicator-answer-prototype-hit--year-over-year { top: 70%; left: 10%; width: 47%; height: 6%; }
  .ai-indicator-answer-prototype-question { top: 87.4%; left: 3%; width: 80%; height: 5%; border: 0; background: transparent; color: transparent; caret-color: transparent; }
  .ai-indicator-answer-prototype-hit--send { top: 87.4%; right: 2%; width: 12%; height: 5%; }
  .ai-indicator-answer-prototype-hit:focus-visible, .ai-indicator-answer-prototype-question:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .ai-indicator-answer-prototype-copy, .ai-indicator-answer-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
