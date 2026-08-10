<template>
  <s-layout
    navbar="none"
    :tabbar="''"
    :bgStyle="{ backgroundColor: '#f8faff' }"
  >
    <ai-assistant-prototype-canvas
      v-if="isPrototypeCanvas"
      @open-evidence="openEvidence"
      @submit-question="submitQuestion"
      @open-question="openQuestion"
      @clear-recent="clearPrototypeRecentQuestions"
    />
    <view v-else class="ai-assistant-page">
      <view class="ai-assistant-hero">
        <view class="ai-assistant-toolbar">
          <view class="ai-assistant-brand">
            <view class="ai-assistant-brand__icon" aria-hidden="true">
              <text class="cicon-magic"></text>
            </view>
            <text class="ai-assistant-brand__text">{{ fixture.brand }}</text>
          </view>
          <view
            class="ai-assistant-evidence"
            aria-label="查看回答依据"
            role="button"
            tabindex="0"
            @tap="openEvidence"
            @keydown.enter.prevent="openEvidence"
            @keydown.space.prevent="openEvidence"
          >
            <text class="ai-assistant-evidence__icon cicon-file-text-o" aria-hidden="true"></text>
            <text>{{ fixture.evidenceLabel }}</text>
          </view>
        </view>

        <view class="ai-assistant-welcome">
          <view class="ai-assistant-robot" aria-hidden="true">
            <text class="cicon-android"></text>
          </view>
          <text class="ai-assistant-greeting">{{ fixture.greeting }}</text>
          <text class="ai-assistant-description">{{ fixture.description }}</text>
        </view>

        <view class="ai-assistant-question-box">
          <input
            v-model="question"
            class="ai-assistant-question-input"
            :placeholder="fixture.placeholder"
            placeholder-class="ai-assistant-question-placeholder"
            :maxlength="200"
            confirm-type="send"
            @confirm="submitQuestion"
          />
          <view
            class="ai-assistant-send"
            aria-label="发送问题"
            role="button"
            tabindex="0"
            @tap="submitQuestion"
            @keydown.enter.prevent="submitQuestion"
            @keydown.space.prevent="submitQuestion"
          >
            <uni-icons type="paperplane-filled" size="50" color="#ffffff" />
          </view>
        </view>

        <view class="ai-assistant-metrics" aria-label="AI问数能力范围">
          <view v-for="metric in fixture.metrics" :key="metric.label" class="ai-assistant-metric">
            <text class="ai-assistant-metric__icon" :class="metric.icon" aria-hidden="true"></text>
            <text>{{ metric.label }}</text>
          </view>
        </view>
      </view>

      <view class="ai-assistant-content">
        <view class="ai-assistant-section-heading">
          <view class="ai-assistant-section-heading__marker"></view>
          <text>{{ fixture.suggestionTitle }}</text>
        </view>

        <view class="ai-assistant-suggestion-grid">
          <view
            v-for="suggestion in fixture.suggestions"
            :key="suggestion.id"
            class="ai-assistant-suggestion"
            :aria-label="`询问${suggestion.title}`"
            role="button"
            tabindex="0"
            @tap="openQuestion(suggestion.prompt, suggestion.scene)"
            @keydown.enter.prevent="openQuestion(suggestion.prompt, suggestion.scene)"
            @keydown.space.prevent="openQuestion(suggestion.prompt, suggestion.scene)"
          >
            <view class="ai-assistant-suggestion__icon" aria-hidden="true">
              <text :class="suggestion.icon"></text>
            </view>
            <text class="ai-assistant-suggestion__title">{{ suggestion.title }}</text>
            <view class="ai-assistant-suggestion__bottom">
              <text class="ai-assistant-suggestion__prompt">{{ suggestion.prompt }}</text>
              <uni-icons type="arrowthinright" size="38" color="#246af0" />
            </view>
          </view>
        </view>

        <view class="ai-assistant-recent">
          <view class="ai-assistant-recent__heading">
            <view class="ai-assistant-section-heading ai-assistant-section-heading--recent">
              <view class="ai-assistant-section-heading__marker"></view>
              <text>{{ fixture.recentTitle }}</text>
            </view>
            <view
              class="ai-assistant-clear"
              aria-label="清空最近提问"
              role="button"
              tabindex="0"
              @tap="clearRecentQuestions"
              @keydown.enter.prevent="clearRecentQuestions"
              @keydown.space.prevent="clearRecentQuestions"
            >
              {{ fixture.clearLabel }}
            </view>
          </view>

          <view v-if="visibleRecentQuestions.length" class="ai-assistant-recent__list">
            <view
              v-for="item in visibleRecentQuestions"
              :key="item.id"
              class="ai-assistant-recent__item"
              :aria-label="`再次询问：${item.question}`"
              role="button"
              tabindex="0"
              @tap="openQuestion(item.question, item.scene)"
              @keydown.enter.prevent="openQuestion(item.question, item.scene)"
              @keydown.space.prevent="openQuestion(item.question, item.scene)"
            >
              <text
                class="ai-assistant-recent__icon cicon-time-o"
                aria-hidden="true"
              ></text>
              <view class="ai-assistant-recent__copy">
                <text class="ai-assistant-recent__question">{{ item.question }}</text>
                <text class="ai-assistant-recent__time">{{ item.time }}</text>
              </view>
              <uni-icons type="arrowthinright" size="26" color="#246af0" />
            </view>
          </view>
          <view v-else class="ai-assistant-recent__empty">暂无最近提问</view>
        </view>

        <view class="ai-assistant-disclaimer">
          <uni-icons type="info" size="30" color="#7d8796" />
          <text>{{ fixture.disclaimer }}</text>
        </view>
      </view>
    </view>
    <region-tabbar v-if="!isPrototypeCanvas" active-path="/pages/region/ai-assistant" />
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import {
    createAiAssistantFixture,
    encodeAiQuestionForRoute,
  } from '@/region/mock/ai-assistant';
  import AiAssistantPrototypeCanvas from '@/region/components/ai-assistant-prototype-canvas.vue';
  import RegionTabbar from '@/region/components/region-tabbar.vue';

  uni.hideTabBar({ fail: () => {} });

  const fixture = ref(createAiAssistantFixture());
  const question = ref('');
  const visibleRecentQuestions = ref([...fixture.value.recentQuestions]);
  const isPrototypeVisual = ref(false);
  const isPrototypeCanvas = computed(
    () =>
      isPrototypeVisual.value &&
      question.value.length === 0 &&
      visibleRecentQuestions.value.length === fixture.value.recentQuestions.length,
  );

  const openQuestion = (value, scene = 'indicator-answer') => {
    const encodedQuestion = encodeAiQuestionForRoute(value);
    if (!encodedQuestion) return;

    sheep.$router.go('/pages/region/ai-chat', {
      prototypeScene: scene,
      question: encodedQuestion,
    });
  };

  const submitQuestion = (value = question.value) => {
    const submittedQuestion = typeof value === 'string' ? value : question.value;
    openQuestion(submittedQuestion, 'indicator-answer');
  };

  const openEvidence = () => {
    sheep.$router.go('/pages/region/ai-sources', {
      prototypeScene: 'indicator',
    });
  };

  const clearRecentQuestions = () => {
    visibleRecentQuestions.value = [];
  };
  const clearPrototypeRecentQuestions = () => {
    isPrototypeVisual.value = false;
    clearRecentQuestions();
  };

  onLoad((options = {}) => {
    const nextFixture = createAiAssistantFixture(options);
    fixture.value = nextFixture;
    question.value = nextFixture.initialQuestion;
    visibleRecentQuestions.value = [...nextFixture.recentQuestions];
    isPrototypeVisual.value = options?.prototypeVisual === '1';
  });
</script>

<style lang="scss" scoped>
  @import '@/region/shared/palette.scss';

  .ai-assistant-page {
    min-height: 100vh;
    padding-bottom: calc(58px + env(safe-area-inset-bottom));
    box-sizing: border-box;
    background: region-canvas;
    color: region-title;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .ai-assistant-hero {
    height: 565rpx;
    box-sizing: border-box;
    padding: 43rpx 29rpx 0;
    border-bottom: 1rpx solid #d6e4f3;
    background:
      radial-gradient(ellipse 46% 45% at 52% 30%, rgba(77, 184, 224, 0.2) 0%, transparent 72%),
      radial-gradient(ellipse 54% 66% at 100% 100%, rgba(23, 105, 232, 0.16) 0%, transparent 72%),
      region-light-hero;
    color: region-title;
  }

  .ai-assistant-toolbar,
  .ai-assistant-brand,
  .ai-assistant-evidence,
  .ai-assistant-question-box,
  .ai-assistant-metrics,
  .ai-assistant-metric,
  .ai-assistant-section-heading,
  .ai-assistant-suggestion__bottom,
  .ai-assistant-recent__heading,
  .ai-assistant-recent__item,
  .ai-assistant-disclaimer {
    display: flex;
    align-items: center;
  }

  .ai-assistant-toolbar {
    justify-content: space-between;
  }

  .ai-assistant-brand {
    gap: 15rpx;
  }

  .ai-assistant-brand__icon {
    display: flex;
    width: 52rpx;
    height: 52rpx;
    align-items: center;
    justify-content: center;
    border-radius: 13rpx;
    background: linear-gradient(142deg, #377af0 0%, #2354d0 100%);
    box-shadow: 0 9rpx 22rpx rgba(23, 105, 232, 0.18);
    color: #ffffff;
    font-size: 34rpx;
    line-height: 1;
  }

  .ai-assistant-brand__text {
    display: block;
    font-size: 41rpx;
    font-weight: 600;
    line-height: 52rpx;
    letter-spacing: -1rpx;
    transform: translateY(1rpx) scaleX(1.008);
    transform-origin: left center;
  }

  .ai-assistant-evidence {
    min-width: 86rpx;
    height: 52rpx;
    justify-content: flex-end;
    gap: 12rpx;
    color: #647a93;
    margin-right: 6rpx;
    font-size: 17rpx;
    line-height: 1;
  }

  .ai-assistant-evidence__icon {
    position: relative;
    left: -2rpx;
    font-size: 37rpx;
  }

  .ai-assistant-evidence > text:last-child {
    position: relative;
    left: -5.3rpx;
    font-weight: 300;
  }

  .ai-assistant-welcome {
    display: flex;
    align-items: center;
    flex-direction: column;
  }

  .ai-assistant-robot {
    display: flex;
    width: 141rpx;
    height: 141rpx;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    margin-top: 38rpx;
    border: 1rpx solid #b8dcf5;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.58);
    color: #35a9c7;
    font-size: 66rpx;
    box-shadow: 0 0 54rpx rgba(39, 127, 220, 0.1) inset;
  }

  .ai-assistant-greeting {
    margin-top: 17rpx;
    font-size: 37rpx;
    font-weight: 500;
    line-height: 44rpx;
    letter-spacing: 0.88rpx;
    transform: translateY(1rpx) scaleX(1.008);
  }

  .ai-assistant-description {
    margin-top: 4rpx;
    color: region-muted;
    font-size: 17rpx;
    font-weight: 250;
    line-height: 29rpx;
    letter-spacing: -0.18rpx;
    transform: scaleX(1.018);
  }

  .ai-assistant-question-box {
    height: 92rpx;
    box-sizing: border-box;
    margin-top: 26rpx;
    padding: 0 11rpx 0 29rpx;
    border: 1rpx solid #cbdced;
    border-radius: 22rpx;
    background: rgba(255, 255, 255, 0.82);
    box-shadow: region-shadow;
  }

  .ai-assistant-question-input {
    min-width: 0;
    height: 100%;
    flex: 1;
    color: region-title;
    font-size: 21rpx;
    font-weight: 300;
    line-height: 92rpx;
    transform: translateY(1rpx);
  }

  .ai-assistant-question-placeholder {
    color: #98a7b7;
    transform: translateX(-1rpx) scaleX(1.004);
    transform-origin: left center;
  }

  .ai-assistant-send {
    display: flex;
    width: 69rpx;
    height: 69rpx;
    flex: none;
    align-items: center;
    justify-content: center;
    border-radius: 14rpx;
    background: region-primary;
    box-shadow: 0 10rpx 24rpx rgba(12, 42, 149, 0.32);
  }

  .ai-assistant-metrics {
    justify-content: center;
    gap: 20rpx;
    margin-top: 18rpx;
    color: region-muted;
    font-size: 14rpx;
    line-height: 23rpx;
    transform: translateY(3rpx);
  }

  .ai-assistant-metric {
    gap: 8rpx;
  }

  .ai-assistant-metric > text:last-child {
    font-weight: 200;
    -webkit-font-smoothing: antialiased;
  }

  .ai-assistant-metric:first-child {
    transform: translateX(6rpx);
  }

  .ai-assistant-metric:nth-child(2) {
    transform: translateX(2rpx);
  }

  .ai-assistant-metric:nth-child(3) {
    transform: translateX(-1rpx);
  }

  .ai-assistant-metric__icon {
    font-size: 25rpx;
    line-height: 1;
  }

  .ai-assistant-metric:nth-child(2) .ai-assistant-metric__icon {
    transform: translateY(2rpx);
  }

  .ai-assistant-metric:nth-child(3) .ai-assistant-metric__icon {
    transform: translateY(-1rpx);
  }

  .ai-assistant-content {
    box-sizing: border-box;
    padding: 36rpx 24rpx 32rpx;
    background: region-canvas;
  }

  .ai-assistant-section-heading {
    color: region-title;
    font-size: 29rpx;
    font-weight: 700;
    line-height: 36rpx;
    letter-spacing: 1rpx;
  }

  .ai-assistant-section-heading > text {
    display: block;
    transform: scaleX(1.01);
    transform-origin: left center;
    -webkit-font-smoothing: antialiased;
  }

  .ai-assistant-section-heading:not(.ai-assistant-section-heading--recent) > text {
    letter-spacing: 0.44rpx;
    transform: scaleX(1.025);
  }

  .ai-assistant-section-heading__marker {
    width: 6rpx;
    height: 36rpx;
    margin-right: 14rpx;
    border-radius: 4rpx;
    background: region-primary;
  }

  .ai-assistant-suggestion-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 15rpx 13rpx;
    margin-top: 50rpx;
  }

  .ai-assistant-suggestion {
    min-width: 0;
    height: 200rpx;
    box-sizing: border-box;
    padding: 26rpx 18rpx 22rpx 21rpx;
    border: 1rpx solid region-border;
    border-radius: 21rpx;
    background: region-surface;
    box-shadow: region-shadow;
  }

  .ai-assistant-suggestion__icon {
    display: flex;
    width: 65rpx;
    height: 65rpx;
    align-items: center;
    justify-content: center;
    border-radius: 18rpx;
    background: region-tint;
    color: region-primary;
    font-size: 42rpx;
    line-height: 1;
  }

  .ai-assistant-suggestion__title {
    display: block;
    margin-top: 24rpx;
    color: region-title;
    font-family: 'Hiragino Sans GB', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    font-size: 18.95rpx;
    font-weight: 600;
    line-height: 24rpx;
    letter-spacing: 0;
    transform: translateX(1rpx) scaleX(1.01);
    transform-origin: left center;
    -webkit-font-smoothing: antialiased;
  }

  .ai-assistant-suggestion__bottom {
    min-width: 0;
    justify-content: space-between;
    margin-top: 1rpx;
    transform: translateY(1rpx);
  }

  .ai-assistant-suggestion__bottom :deep(.uni-icons) {
    transform: translate(3rpx, 5rpx);
  }

  .ai-assistant-suggestion__prompt {
    overflow: hidden;
    min-width: 0;
    flex: 1;
    color: region-muted;
    font-size: 15rpx;
    font-weight: 350;
    letter-spacing: 0.48rpx;
    line-height: 22rpx;
    text-overflow: ellipsis;
    transform: translateX(1.32rpx) scaleX(0.998);
    transform-origin: left center;
    white-space: nowrap;
  }

  .ai-assistant-recent {
    min-height: 283rpx;
    box-sizing: border-box;
    margin-top: 24rpx;
    padding: 32rpx 23rpx 9rpx;
    border: 1rpx solid region-border;
    border-radius: 22rpx;
    background: region-surface;
    box-shadow: region-shadow;
  }

  .ai-assistant-recent__heading {
    justify-content: space-between;
    font-family: 'OPPOSANS', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .ai-assistant-section-heading--recent {
    font-size: 29rpx;
    font-weight: 500;
  }

  .ai-assistant-section-heading--recent > text {
    letter-spacing: 0.22rpx;
    transform: scaleX(1.035);
  }

  .ai-assistant-clear {
    color: region-muted;
    font-size: 19rpx;
    font-weight: 500;
    line-height: 36rpx;
  }

  .ai-assistant-recent__list {
    margin-top: 29rpx;
  }

  .ai-assistant-recent__icon {
    flex: none;
    color: #246af0;
    font-size: 32.5rpx;
    line-height: 1;
    transform: translateY(-2rpx);
  }

  .ai-assistant-recent__item {
    min-height: 82rpx;
    box-sizing: border-box;
    border-bottom: 1rpx solid region-border;
  }

  .ai-assistant-recent__item:last-child {
    border-bottom: 0;
  }

  .ai-assistant-recent__item > :deep(.uni-icons) {
    transform: translate(2rpx, -4rpx);
  }

  .ai-assistant-recent__copy {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    margin-left: 22rpx;
    transform: translateY(-1rpx);
  }

  .ai-assistant-recent__question {
    overflow: hidden;
    color: region-title;
    font-size: 17rpx;
    font-weight: 300;
    line-height: 24rpx;
    letter-spacing: 0.35rpx;
    text-overflow: ellipsis;
    transform: scaleX(0.998);
    transform-origin: left center;
    white-space: nowrap;
    -webkit-font-smoothing: antialiased;
  }

  .ai-assistant-recent__time {
    margin-top: 5.7rpx;
    color: region-muted;
    font-size: 14rpx;
    font-weight: 250;
    line-height: 22rpx;
    -webkit-font-smoothing: antialiased;
  }

  .ai-assistant-recent__empty {
    height: 158rpx;
    color: #8a929e;
    font-size: 19rpx;
    line-height: 158rpx;
    text-align: center;
  }

  .ai-assistant-disclaimer {
    gap: 12rpx;
    min-height: 45rpx;
    margin: 21rpx 5rpx 0;
    color: #7d8796;
    font-size: 14rpx;
    font-weight: 200;
    line-height: 23rpx;
  }

  .ai-assistant-disclaimer > text:last-child {
    display: block;
    transform: scaleX(0.96);
    transform-origin: left center;
    -webkit-font-smoothing: antialiased;
  }

  .ai-assistant-disclaimer :deep(.uni-icons) {
    transform: translate(1rpx, 2rpx);
  }

  .ai-assistant-evidence:focus-visible,
  .ai-assistant-send:focus-visible,
  .ai-assistant-suggestion:focus-visible,
  .ai-assistant-clear:focus-visible,
  .ai-assistant-recent__item:focus-visible {
    outline: 4rpx solid rgba(73, 144, 255, 0.72);
    outline-offset: 4rpx;
  }
</style>
