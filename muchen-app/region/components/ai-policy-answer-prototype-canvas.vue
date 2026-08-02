<template>
  <view class="ai-policy-answer-prototype-canvas">
    <image
      class="ai-policy-answer-prototype-canvas__image"
      src="/static/region/ai-policy-answer-prototype-26.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="ai-policy-answer-prototype-hit ai-policy-answer-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('goBack')"
      @keydown.enter.prevent="emit('goBack')"
      @keydown.space.prevent="emit('goBack')"
    ><text class="ai-policy-answer-prototype-copy">返回</text></view>
    <view
      class="ai-policy-answer-prototype-hit ai-policy-answer-prototype-hit--evidence"
      aria-label="查看回答依据"
      role="button"
      tabindex="0"
      @tap="emit('openEvidence')"
      @keydown.enter.prevent="emit('openEvidence')"
      @keydown.space.prevent="emit('openEvidence')"
    ><text class="ai-policy-answer-prototype-copy">查看回答依据</text></view>

    <input
      v-model="question"
      class="ai-policy-answer-prototype-question"
      aria-label="继续追问"
      :maxlength="200"
      confirm-type="send"
      @confirm="emit('submitFollowUp', question)"
    />
    <view
      class="ai-policy-answer-prototype-hit ai-policy-answer-prototype-hit--send"
      aria-label="发送追问"
      role="button"
      tabindex="0"
      @tap="emit('submitFollowUp', question)"
      @keydown.enter.prevent="emit('submitFollowUp', question)"
      @keydown.space.prevent="emit('submitFollowUp', question)"
    ><text class="ai-policy-answer-prototype-copy">发送追问</text></view>

    <view class="ai-policy-answer-prototype-screenreader" role="region" aria-label="AI问数政策知识回答">
      <text>AI问数</text>
      <text>数据共享责任部门有哪些更新要求？</text>
      <text>政策知识回答</text>
      <text>可信度96%</text>
      <text>按期更新：</text>
      <text>可追溯：</text>
      <text>适用部门：23个责任部门</text>
      <text>查看 3 条回答依据</text>
    </view>
  </view>
</template>

<script setup>
  import { ref } from 'vue';

  const emit = defineEmits(['goBack', 'openEvidence', 'submitFollowUp']);
  const question = ref('');
</script>

<style lang="scss" scoped>
  .ai-policy-answer-prototype-canvas { position: relative; width: 100%; min-height: 100vh; aspect-ratio: 853 / 1845; background: #fafbff; }
  .ai-policy-answer-prototype-canvas__image { display: block; width: 100%; height: 216.2954vw; }
  .ai-policy-answer-prototype-hit, .ai-policy-answer-prototype-question { position: absolute; z-index: 1; display: block; box-sizing: border-box; outline: 0; }
  .ai-policy-answer-prototype-hit--back { top: 0; left: 0; width: 15%; height: 8%; }
  .ai-policy-answer-prototype-hit--evidence { top: 50.2%; left: 15%; width: 70%; height: 5%; }
  .ai-policy-answer-prototype-question { top: 68.5%; left: 3%; width: 80%; height: 5%; border: 0; background: transparent; color: transparent; caret-color: transparent; }
  .ai-policy-answer-prototype-hit--send { top: 68.5%; right: 2%; width: 12%; height: 5%; }
  .ai-policy-answer-prototype-hit:focus-visible, .ai-policy-answer-prototype-question:focus-visible { outline: 3rpx solid #276dec; outline-offset: -3rpx; }
  .ai-policy-answer-prototype-copy, .ai-policy-answer-prototype-screenreader { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); opacity: 0; pointer-events: none; white-space: nowrap; }
</style>
