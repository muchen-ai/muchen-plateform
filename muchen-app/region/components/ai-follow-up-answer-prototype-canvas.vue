<template>
  <view class="ai-follow-up-answer-prototype-canvas">
    <image
      class="ai-follow-up-answer-prototype-canvas__image"
      src="/static/region/ai-follow-up-answer-prototype-27.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="ai-follow-up-answer-prototype-hit ai-follow-up-answer-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="ai-follow-up-answer-prototype-copy">返回</text></view>
    <view
      class="ai-follow-up-answer-prototype-hit ai-follow-up-answer-prototype-hit--evidence"
      aria-label="查看回答依据"
      role="button"
      tabindex="0"
      @tap="emit('openEvidence')"
      @keydown.enter.prevent="emit('openEvidence')"
      @keydown.space.prevent="emit('openEvidence')"
    ><text class="ai-follow-up-answer-prototype-copy">查看回答依据</text></view>

    <input
      v-model="question"
      class="ai-follow-up-answer-prototype-question"
      aria-label="继续追问"
      :maxlength="200"
      confirm-type="send"
      @confirm="emit('submitFollowUp', question)"
    />
    <view
      class="ai-follow-up-answer-prototype-hit ai-follow-up-answer-prototype-hit--send"
      aria-label="发送追问"
      role="button"
      tabindex="0"
      @tap="emit('submitFollowUp', question)"
      @keydown.enter.prevent="emit('submitFollowUp', question)"
      @keydown.space.prevent="emit('submitFollowUp', question)"
    ><text class="ai-follow-up-answer-prototype-copy">发送追问</text></view>

    <view class="ai-follow-up-answer-prototype-screenreader" role="region" aria-label="AI问数二轮追问回答">
      <text>AI问数</text>
      <text>上一轮结论</text>
      <text>上半年GDP同比增长6.8%，高于全省平均0.6个百分点，位列全省第4。</text>
      <text>哪个行业对GDP增长贡献最大？</text>
      <text>行业贡献拆解</text>
      <text>可信度96%</text>
      <text>2.6个百分点</text>
      <text>第一产业</text>
      <text>第二产业</text>
      <text>第三产业</text>
      <text>查看 6 条回答依据</text>
    </view>
  </view>
</template>

<script setup>
  import { ref } from 'vue';

  const emit = defineEmits(['goBack', 'openEvidence', 'submitFollowUp']);
  const question = ref('');
</script>

<style lang="scss" scoped>
  .ai-follow-up-answer-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #fafbff; }
  .ai-follow-up-answer-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .ai-follow-up-answer-prototype-hit, .ai-follow-up-answer-prototype-question { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .ai-follow-up-answer-prototype-hit--back { top: 0; left: 0; width: 15%; height: 8%; }
  .ai-follow-up-answer-prototype-hit--evidence { top: 60.2%; left: 15%; width: 70%; height: 5%; }
  .ai-follow-up-answer-prototype-question { top: 77%; left: 3%; width: 80%; height: 5%; border: 0; background: transparent; color: transparent; caret-color: transparent; }
  .ai-follow-up-answer-prototype-hit--send { top: 77%; right: 2%; width: 12%; height: 5%; }
  .ai-follow-up-answer-prototype-hit:focus-visible, .ai-follow-up-answer-prototype-question:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .ai-follow-up-answer-prototype-copy, .ai-follow-up-answer-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
