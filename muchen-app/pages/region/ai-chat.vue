<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#fafbff' }">
    <ai-indicator-answer-prototype-canvas
      v-if="isIndicatorPrototypeCanvas"
      @go-back="goBack"
      @open-evidence="openEvidence"
      @open-follow-up="openFollowUp"
      @submit-follow-up="submitFollowUp"
    />
    <ai-policy-answer-prototype-canvas
      v-else-if="isPolicyPrototypeCanvas"
      @go-back="goBack"
      @open-evidence="openEvidence"
      @submit-follow-up="submitFollowUp"
    />
    <ai-follow-up-answer-prototype-canvas
      v-else-if="isFollowUpPrototypeCanvas"
      @go-back="goBack"
      @open-evidence="openEvidence"
      @submit-follow-up="submitFollowUp"
    />
    <view v-else class="ai-chat-page" :class="{ 'is-policy': isPolicyAnswer, 'is-follow-up': isFollowUp }">
      <header class="ai-chat-header">
        <view class="ai-chat-header__back" role="button" tabindex="0" aria-label="返回" @tap="goBack" @keydown.enter.stop.prevent="goBack" @keydown.space.stop.prevent="goBack">
          <uni-icons type="arrowthinleft" size="54" color="#071b3f" />
        </view>
        <view class="ai-chat-heading">
          <text class="ai-chat-heading__title">{{ fixture.header.title }}</text>
          <text class="ai-chat-heading__subtitle">{{ fixture.header.subtitle }}</text>
        </view>
        <text class="ai-chat-header__connection">{{ fixture.header.connection }}</text>
      </header>

      <main class="ai-chat-conversation">
        <section v-if="isFollowUp" class="ai-chat-previous">
          <text class="ai-chat-previous__label">{{ fixture.previousConclusion.label }}</text>
          <text class="ai-chat-previous__text">{{ fixture.previousConclusion.text }}</text>
        </section>
        <section class="ai-chat-question">
          <text class="ai-chat-question__bubble">{{ fixture.question }}</text>
          <view class="ai-chat-question__avatar" aria-hidden="true">
            <uni-icons type="person-filled" size="52" color="#ffffff" />
          </view>
        </section>

        <section class="ai-chat-answer">
          <view class="ai-chat-answer__avatar" aria-hidden="true">
            <view class="ai-chat-robot cicon-android">
              <view class="ai-chat-robot__antenna">
                <view></view>
                <view></view>
              </view>
              <view class="ai-chat-robot__body">
                <view class="ai-chat-robot__eyes">
                  <view></view>
                  <view></view>
                </view>
                <view class="ai-chat-robot__mouth"></view>
              </view>
            </view>
          </view>

          <article class="ai-chat-card">
            <view class="ai-chat-card__heading">
              <view class="ai-chat-card__title">
                <view class="ai-chat-sparkle cicon-magic" aria-hidden="true">
                  <view class="ai-chat-sparkle__main"></view>
                  <view class="ai-chat-sparkle__small"></view>
                  <view class="ai-chat-sparkle__dot"></view>
                </view>
                <text>{{ fixture.answer.title }}</text>
              </view>
              <text class="ai-chat-card__confidence">{{ fixture.answer.confidence }}</text>
            </view>

            <template v-if="isIndicatorAnswer">
            <view class="ai-chat-summary">
              <text class="ai-chat-summary__line"
                >{{ fixture.answer.summary.prefix
                }}<text class="ai-chat-summary__strong">{{ fixture.answer.summary.gdp }}</text
                >{{ fixture.answer.summary.middle }}</text
              >
              <text class="ai-chat-summary__line"
                ><text class="ai-chat-summary__strong">{{ fixture.answer.summary.growth }}</text
                >{{ fixture.answer.summary.suffix }}</text
              >
            </view>

            <view class="ai-chat-stats">
              <view
                v-for="stat in fixture.answer.stats"
                :key="stat.label"
                class="ai-chat-stat"
              >
                <text class="ai-chat-stat__label">{{ stat.label }}</text>
                <text class="ai-chat-stat__value">{{ stat.value }}</text>
              </view>
            </view>

            <view class="ai-chat-chart" aria-label="GDP同比增速趋势图">
              <view
                v-for="(label, index) in fixture.answer.chart.yLabels"
                :key="label"
                class="ai-chat-chart__y-label"
                :style="{ top: `${index * 51}rpx` }"
              >
                {{ label }}
              </view>
              <view class="ai-chat-chart__plot">
                <view
                  v-for="(label, index) in fixture.answer.chart.yLabels"
                  :key="`grid-${label}`"
                  class="ai-chat-chart__grid"
                  :class="{ 'is-highlighted': index === 1 }"
                  :style="{ top: `${index * 25}%` }"
                ></view>
                <view
                  v-for="segment in chartSegments"
                  :key="segment.id"
                  class="ai-chat-chart__segment"
                  :style="segment.style"
                ></view>
                <view
                  v-for="point in chartPoints"
                  :key="point.id"
                  class="ai-chat-chart__point"
                  :style="point.style"
                ></view>
                <text
                  v-for="(label, index) in fixture.answer.chart.labels"
                  :key="`label-${label}`"
                  class="ai-chat-chart__x-label"
                  :style="{ left: `${chartPoints[index].x}rpx` }"
                >
                  {{ label }}
                </text>
              </view>
            </view>

            <view class="ai-chat-insights">
              <text
                v-for="insight in fixture.answer.insights"
                :key="insight"
                class="ai-chat-insight"
              >
                <text class="ai-chat-insight__bullet">•</text>
                {{ insight }}
              </text>
            </view>
            </template>

            <template v-else-if="isPolicyAnswer">
              <text class="ai-chat-policy-intro">{{ fixture.answer.introduction }}</text>
              <view class="ai-chat-policy-requirements">
                <view
                  v-for="requirement in fixture.answer.requirements"
                  :key="requirement.id"
                  class="ai-chat-policy-requirement"
                >
                  <text class="ai-chat-policy-requirement__id">{{ requirement.id }}</text>
                  <text class="ai-chat-policy-requirement__copy"
                    ><text class="ai-chat-policy-requirement__title">{{ requirement.title }}：</text>{{ requirement.detail }}</text
                  >
                </view>
              </view>
              <view class="ai-chat-policy-meta">
                <text v-for="item in fixture.answer.meta" :key="item.label"
                  >{{ item.label }}：{{ item.value }}</text
                >
              </view>
            </template>

            <template v-else>
              <text class="ai-chat-follow-summary">{{ fixture.answer.summary.prefix }}<text class="ai-chat-follow-summary__strong">{{ fixture.answer.summary.strong }}</text>{{ fixture.answer.summary.suffix }}</text>
              <view class="ai-chat-follow-chart" aria-label="三次产业贡献对比">
                <view class="ai-chat-follow-chart__grid"><view v-for="line in 5" :key="line" :style="{ left: `${(line - 1) * 25}%` }"></view></view>
                <view v-for="bar in fixture.answer.chart" :key="bar.label" class="ai-chat-follow-chart__row">
                  <text>{{ bar.label }}</text><view class="ai-chat-follow-chart__track"><view class="ai-chat-follow-chart__bar" :style="{ width: `${bar.width}%` }"></view></view>
                </view>
              </view>
              <view class="ai-chat-follow-insights">
                <text v-for="insight in fixture.answer.insights" :key="insight"><text class="ai-chat-insight__bullet">•</text> {{ insight }}</text>
              </view>
            </template>

            <view class="ai-chat-evidence" role="button" tabindex="0" aria-label="查看回答依据" @tap="openEvidence" @keydown.enter.stop.prevent="openEvidence" @keydown.space.stop.prevent="openEvidence">
              <view class="ai-chat-evidence__label">
                <text class="cicon-file-text-o" aria-hidden="true"></text>
                <text>{{ fixture.answer.evidenceLabel }}</text>
              </view>
              <uni-icons type="right" size="32" color="#2462ed" />
            </view>
          </article>
        </section>

        <section v-if="isIndicatorAnswer" class="ai-chat-suggestions">
          <text class="ai-chat-suggestions__title">{{ fixture.suggestionTitle }}</text>
          <view v-for="suggestion in fixture.suggestions" :key="suggestion.id" class="ai-chat-suggestion" role="button" tabindex="0" :aria-label="`继续追问：${suggestion.label}`" @tap="openFollowUp(suggestion.label)" @keydown.enter.stop.prevent="openFollowUp(suggestion.label)" @keydown.space.stop.prevent="openFollowUp(suggestion.label)">
            <text>{{ suggestion.label }}</text>
            <uni-icons type="arrowthinright" size="36" color="#2462ed" />
          </view>
        </section>
      </main>

      <footer class="ai-chat-composer">
        <input v-model="followUpQuestion" class="ai-chat-composer__input" :placeholder="fixture.composer.placeholder" placeholder-class="ai-chat-composer__placeholder" aria-label="继续追问" :maxlength="200" confirm-type="send" @confirm="submitFollowUp" />
        <view class="ai-chat-composer__send" role="button" tabindex="0" aria-label="发送追问" @tap="submitFollowUp" @keydown.enter.stop.prevent="submitFollowUp" @keydown.space.stop.prevent="submitFollowUp">
          <uni-icons type="paperplane-filled" size="52" color="#ffffff" />
        </view>
      </footer>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import {
    createAiChatFixture,
    encodeAiChatQuestionForRoute,
  } from '@/region/mock/ai-chat';
  import AiIndicatorAnswerPrototypeCanvas from '@/region/components/ai-indicator-answer-prototype-canvas.vue';
  import AiPolicyAnswerPrototypeCanvas from '@/region/components/ai-policy-answer-prototype-canvas.vue';
  import AiFollowUpAnswerPrototypeCanvas from '@/region/components/ai-follow-up-answer-prototype-canvas.vue';

  const PLOT_WIDTH = 498;
  const PLOT_HEIGHT = 204;
  const fixture = ref(createAiChatFixture());
  const followUpQuestion = ref('');
  const isPrototypeVisual = ref(false);
  const isIndicatorAnswer = computed(() => fixture.value.scene === 'indicator-answer');
  const isPolicyAnswer = computed(() => fixture.value.scene === 'policy-answer');
  const isFollowUp = computed(() => fixture.value.scene === 'follow-up');
  const isIndicatorPrototypeCanvas = computed(
    () =>
      isPrototypeVisual.value &&
      isIndicatorAnswer.value &&
      fixture.value.question === '白银市上半年GDP表现如何？',
  );
  const isPolicyPrototypeCanvas = computed(
    () =>
      isPrototypeVisual.value &&
      isPolicyAnswer.value &&
      fixture.value.question === '数据共享责任部门有哪些更新要求？',
  );
  const isFollowUpPrototypeCanvas = computed(
    () =>
      isPrototypeVisual.value &&
      isFollowUp.value &&
      fixture.value.question === '哪个行业对GDP增长贡献最大？',
  );

  const chartPoints = computed(() => {
    if (!isIndicatorAnswer.value) return [];
    const { labels, values } = fixture.value.answer.chart;
    return values.map((value, index) => {
      const x = (index / (values.length - 1)) * PLOT_WIDTH;
      const y = ((8 - value) / 8) * PLOT_HEIGHT;
      return Object.freeze({
        id: labels[index],
        label: labels[index],
        x,
        y,
        style: Object.freeze({ left: `${x}rpx`, top: `${y}rpx` }),
      });
    });
  });

  const chartSegments = computed(() =>
    chartPoints.value.slice(0, -1).map((point, index) => {
      const nextPoint = chartPoints.value[index + 1];
      const deltaX = nextPoint.x - point.x;
      const deltaY = nextPoint.y - point.y;
      const width = Math.hypot(deltaX, deltaY);
      const rotation = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
      return Object.freeze({
        id: `${point.id}-${nextPoint.id}`,
        style: Object.freeze({
          left: `${point.x}rpx`,
          top: `${point.y}rpx`,
          width: `${width}rpx`,
          transform: `rotate(${rotation}deg)`,
        }),
      });
    }),
  );

  const goBack = () => {
    sheep.$router.go('/pages/region/ai-assistant', { prototypeScene: 'home' });
  };

  const openEvidence = () => {
    sheep.$router.go('/pages/region/ai-sources', {
      prototypeScene: isPolicyAnswer.value ? 'policy' : 'indicator',
    });
  };

  const openFollowUp = (question) => {
    const encodedQuestion = encodeAiChatQuestionForRoute(question);
    if (!encodedQuestion) return;

    sheep.$router.go('/pages/region/ai-chat', {
      prototypeScene: 'follow-up',
      question: encodedQuestion,
    });
  };

  const submitFollowUp = (value = followUpQuestion.value) => {
    const submittedQuestion = typeof value === 'string' ? value : followUpQuestion.value;
    openFollowUp(submittedQuestion);
  };

  onLoad((options = {}) => {
    fixture.value = createAiChatFixture(options);
    followUpQuestion.value = '';
    isPrototypeVisual.value = options?.prototypeVisual === '1';
  });
</script>

<style lang="scss" scoped>
  .ai-chat-page {
    position: relative;
    min-height: 1845px;
    box-sizing: border-box;
    overflow: hidden;
    background: #fafbff;
    color: #14213c;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }
  .ai-chat-header {
    position: relative;
    display: flex;
    height: 117rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e6e8ed;
    background: #ffffff;
  }
  .ai-chat-header__back {
    position: absolute;
    left: 32rpx;
    top: 31rpx;
    display: flex;
    width: 54rpx;
    height: 54rpx;
    align-items: center;
  }
  .ai-chat-heading {
    display: flex;
    align-items: center;
    flex-direction: column;
    transform: translate(-34rpx, 2rpx);
  }
  .ai-chat-heading__title {
    color: #17233d;
    font-size: 33rpx;
    font-weight: 800;
    line-height: 41rpx;
  }
  .ai-chat-heading__subtitle {
    margin-top: 4rpx;
    color: #878b95;
    font-size: 19rpx;
    line-height: 27rpx;
  }
  .ai-chat-header__connection {
    position: absolute;
    right: 23rpx;
    top: 40rpx;
    height: 38rpx;
    box-sizing: border-box;
    padding: 0 14rpx;
    border: 2rpx solid #c7d6f8;
    border-radius: 21rpx;
    background: #f6f8ff;
    color: #245bc9;
    font-size: 17rpx;
    font-weight: 700;
    line-height: 34rpx;
  }
  .ai-chat-conversation {
    box-sizing: border-box;
    padding-top: 29rpx;
  }
  .ai-chat-question {
    display: flex;
    height: 77rpx;
    align-items: flex-start;
    justify-content: flex-end;
    padding-right: 23rpx;
    gap: 15rpx;
  }
  .ai-chat-question__bubble {
    display: flex;
    height: 77rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 25rpx;
    border-radius: 21rpx 6rpx 21rpx 21rpx;
    background: #2353f3;
    color: #ffffff;
    font-size: 26.5rpx;
    font-weight: 400;
    line-height: 77rpx;
    white-space: nowrap;
    transform: translateY(1rpx);
  }
  .ai-chat-question__avatar {
    display: flex;
    width: 57rpx;
    height: 57rpx;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    border-radius: 15rpx;
    background: #2054f8;
    transform: translateY(1rpx);
  }
  .ai-chat-question__avatar :deep(.uni-icons) {
    transform: translateY(2rpx);
  }
  .ai-chat-answer {
    display: flex;
    align-items: flex-start;
    margin-top: 26rpx;
    padding: 0 23rpx;
    gap: 15rpx;
  }
  .ai-chat-answer__avatar {
    display: flex;
    width: 58rpx;
    height: 58rpx;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    border-radius: 18rpx;
    background: #eff4ff;
    color: #2661ee;
    line-height: 1;
  }
  .ai-chat-robot {
    position: relative;
    width: 31rpx;
    height: 31rpx;
  }
  .ai-chat-robot.cicon-android:before,
  .ai-chat-sparkle.cicon-magic:before {
    content: none;
  }
  .ai-chat-robot__antenna {
    position: absolute;
    left: 7rpx;
    top: 0;
    display: flex;
    width: 17rpx;
    height: 7rpx;
    justify-content: space-between;
    border-bottom: 2rpx solid #2661ee;
  }
  .ai-chat-robot__antenna > view {
    width: 3rpx;
    height: 3rpx;
    border-radius: 50%;
    background: #2661ee;
  }
  .ai-chat-robot__body {
    position: absolute;
    left: 1rpx;
    top: 6rpx;
    width: 29rpx;
    height: 24rpx;
    box-sizing: border-box;
    border: 3rpx solid #2661ee;
    border-radius: 5rpx;
  }
  .ai-chat-robot__eyes {
    display: flex;
    justify-content: space-between;
    padding: 6rpx 5rpx 0;
  }
  .ai-chat-robot__eyes > view {
    width: 3rpx;
    height: 3rpx;
    border-radius: 50%;
    background: #2661ee;
  }
  .ai-chat-robot__mouth {
    width: 10rpx;
    margin: 4rpx auto 0;
    border-top: 2rpx solid #2661ee;
  }
  .ai-chat-card {
    width: 630rpx;
    height: 765rpx;
    box-sizing: border-box;
    padding: 24rpx 23rpx;
    border: 2rpx solid #dce3eb;
    border-radius: 23rpx;
    background: #ffffff;
    box-shadow: 0 7rpx 23rpx rgba(37, 58, 91, 0.06);
  }
  .ai-chat-card__heading,
  .ai-chat-card__title,
  .ai-chat-stats,
  .ai-chat-evidence,
  .ai-chat-evidence__label,
  .ai-chat-suggestion,
  .ai-chat-composer {
    display: flex;
    align-items: center;
  }
  .ai-chat-card__heading {
    height: 39rpx;
    justify-content: space-between;
  }
  .ai-chat-card__title {
    color: #15213c;
    gap: 9rpx;
    font-size: 21rpx;
    font-weight: 800;
    line-height: 39rpx;
  }
  .ai-chat-card__title .cicon-magic {
    position: relative;
    width: 31rpx;
    height: 31rpx;
    flex: 0 0 auto;
  }
  .ai-chat-sparkle__main,
  .ai-chat-sparkle__small {
    position: absolute;
    background: #2862ee;
    clip-path: polygon(50% 0, 66% 36%, 100% 50%, 66% 64%, 50% 100%, 34% 64%, 0 50%, 34% 36%);
  }
  .ai-chat-sparkle__main {
    left: 1rpx;
    top: 4rpx;
    width: 23rpx;
    height: 23rpx;
  }
  .ai-chat-sparkle__small {
    right: 6rpx;
    top: 0;
    width: 8rpx;
    height: 8rpx;
  }
  .ai-chat-sparkle__dot {
    position: absolute;
    right: 4rpx;
    top: 6rpx;
    width: 5rpx;
    height: 5rpx;
    border-radius: 50%;
    background: #2862ee;
  }
  .ai-chat-card__confidence {
    height: 38rpx;
    box-sizing: border-box;
    padding: 0 12rpx;
    border: 2rpx solid #cce7de;
    border-radius: 20rpx;
    background: #f0faf7;
    color: #438f7d;
    font-size: 18rpx;
    font-weight: 700;
    line-height: 34rpx;
    transform: translateY(-1rpx);
  }
  .ai-chat-summary {
    display: flex;
    flex-direction: column;
    margin-top: 17rpx;
    color: #54627a;
    font-size: 19.5rpx;
    line-height: 32rpx;
  }
  .ai-chat-summary__line {
    display: block;
    height: 32rpx;
    white-space: nowrap;
  }
  .ai-chat-summary__line:first-child {
    letter-spacing: 0.2rpx;
    transform: translateX(-1rpx);
  }
  .ai-chat-summary__line:nth-child(2) {
    position: relative;
    top: -1rpx;
    font-size: 19.3rpx;
  }
  .ai-chat-summary__strong {
    color: #245ee7;
    font-size: 20rpx;
    font-weight: 800;
  }
  .ai-chat-stats {
    overflow: hidden;
    height: 88.5rpx;
    box-sizing: border-box;
    margin-top: 17rpx;
    border: 2rpx solid #e0e5ec;
    border-radius: 17rpx;
  }
  .ai-chat-stat {
    display: flex;
    height: 100%;
    box-sizing: border-box;
    flex: 1;
    align-items: center;
    flex-direction: column;
    justify-content: center;
    border-right: 2rpx solid #e0e5ec;
  }
  .ai-chat-stat:last-child {
    border-right: 0;
  }
  .ai-chat-stat__label {
    color: #7d8491;
    font-size: 14rpx;
    line-height: 22rpx;
  }
  .ai-chat-stat__value {
    margin-top: 2rpx;
    color: #14213c;
    font-size: 25rpx;
    font-weight: 800;
    line-height: 31rpx;
    transform: translateY(-1rpx) scaleY(0.94);
  }
  .ai-chat-chart {
    position: relative;
    height: 246rpx;
    margin-top: 31rpx;
  }
  .ai-chat-chart__y-label {
    position: absolute;
    left: 29rpx;
    width: 23rpx;
    color: #858fa0;
    font-size: 19rpx;
    line-height: 24rpx;
    text-align: right;
    transform: translateY(-11rpx);
  }
  .ai-chat-chart__plot {
    position: absolute;
    left: 68rpx;
    top: 0;
    width: 498rpx;
    height: 204rpx;
  }
  .ai-chat-chart__grid {
    position: absolute;
    left: 0;
    width: 100%;
    border-top: 2rpx dashed #dce3ee;
  }
  .ai-chat-chart__grid.is-highlighted {
    border-color: #a8c2ed;
  }
  .ai-chat-chart__segment {
    position: absolute;
    z-index: 2;
    height: 5rpx;
    border-radius: 3rpx;
    background: #2b62eb;
    transform-origin: left center;
  }
  .ai-chat-chart__point {
    position: absolute;
    z-index: 3;
    width: 14rpx;
    height: 14rpx;
    box-sizing: border-box;
    border: 4rpx solid #2b62eb;
    border-radius: 50%;
    background: #ffffff;
    transform: translate(-7rpx, -5rpx);
  }
  .ai-chat-chart__x-label {
    position: absolute;
    top: 216rpx;
    width: 60rpx;
    color: #858fa0;
    font-size: 19rpx;
    line-height: 25rpx;
    text-align: center;
    transform: translateX(-30rpx);
    white-space: nowrap;
  }
  .ai-chat-insights {
    display: flex;
    flex-direction: column;
    margin-top: 34rpx;
    padding-left: 10rpx;
  }
  .ai-chat-insight {
    display: block;
    color: #5a6780;
    font-size: 17.5rpx;
    line-height: 32rpx;
    white-space: nowrap;
  }
  .ai-chat-insight__bullet {
    margin-right: 0;
    color: #4c5871;
  }
  .ai-chat-evidence {
    height: 65rpx;
    box-sizing: border-box;
    justify-content: space-between;
    margin-top: 19rpx;
    padding: 0 15rpx 0 17rpx;
    border-radius: 13rpx;
    background: #edf4fe;
    color: #2462ed;
  }
  .ai-chat-evidence__label {
    gap: 12rpx;
    font-size: 17rpx;
    line-height: 1;
  }
  .ai-chat-evidence__label .cicon-file-text-o {
    font-size: 28rpx;
  }
  .ai-chat-suggestions {
    display: flex;
    align-items: flex-start;
    flex-direction: column;
    margin-left: 95rpx;
    padding-top: 25rpx;
  }
  .ai-chat-suggestions__title {
    color: #858b96;
    font-size: 15rpx;
    line-height: 24rpx;
  }
  .ai-chat-suggestion {
    height: 61rpx;
    box-sizing: border-box;
    justify-content: space-between;
    margin-top: 23rpx;
    padding: 0 16rpx 0 19rpx;
    border: 2rpx solid #dce3eb;
    border-radius: 31rpx;
    background: #ffffff;
    color: #2462ed;
    font-size: 17rpx;
    line-height: 1;
    white-space: nowrap;
  }
  .ai-chat-suggestion:nth-child(2) {
    width: 232rpx;
  }
  .ai-chat-suggestion:nth-child(3) {
    width: 301rpx;
    margin-top: 25rpx;
  }
  .ai-chat-composer {
    position: absolute;
    left: 0;
    top: 1386rpx;
    width: 100%;
    height: 128rpx;
    box-sizing: border-box;
    align-items: flex-start;
    padding: 22rpx 23rpx 0;
    gap: 14rpx;
    border-top: 2rpx solid #e4e6eb;
    background: #ffffff;
    box-shadow: 0 -8rpx 22rpx rgba(26, 51, 94, 0.025);
  }
  .ai-chat-composer__input {
    height: 76rpx;
    box-sizing: border-box;
    flex: 1;
    padding: 0 23rpx;
    border: 2rpx solid #dce3eb;
    border-radius: 20rpx;
    background: #f6f7fb;
    color: #14213c;
    font-size: 20rpx;
    line-height: 70rpx;
  }
  :deep(.ai-chat-composer__placeholder) {
    color: #7f8793;
  }
  .ai-chat-composer__send {
    display: flex;
    width: 76rpx;
    height: 76rpx;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    border-radius: 18rpx;
    background: #2353f3;
  }
  .ai-chat-composer__send :deep(.uni-icons) {
    transform: translate(-1rpx, 1rpx) rotate(-7deg);
  }
  .is-policy .ai-chat-card { height: 660rpx; }
  .ai-chat-policy-intro { display: block; margin-top: 17rpx; color: #54627a; font-size: 19.5rpx; line-height: 32rpx; transform: translate(-4.5rpx, -1rpx); }
  .ai-chat-policy-requirements { display: flex; flex-direction: column; margin-top: 16.5rpx; gap: 13rpx; }
  .ai-chat-policy-requirement { display: flex; height: 73rpx; box-sizing: border-box; align-items: center; padding: 0 15rpx; border-radius: 13rpx; background: #f7f8fd; transform: translateX(3.5rpx); }
  .ai-chat-policy-requirement__id { display: flex; width: 43rpx; height: 43rpx; align-items: center; justify-content: center; flex: 0 0 auto; border-radius: 10rpx; background: #eaf2ff; color: #2362e9; font-size: 16rpx; font-weight: 800; transform: translateX(-1.5rpx); }
  .ai-chat-policy-requirement__copy { margin-left: 16rpx; color: #5a6780; font-size: 17.5rpx; line-height: 28rpx; white-space: nowrap; transform: translateY(-6rpx); }
  .ai-chat-policy-requirement__title { color: #2462ed; font-weight: 800; letter-spacing: -2rpx; }
  .ai-chat-policy-meta { display: flex; flex-direction: column; margin-top: 14.5rpx; color: #7f8793; font-size: 15.5rpx; line-height: 27rpx; transform: translate(-1rpx, -1rpx); }
  .is-policy .ai-chat-evidence { margin-top: 11.5rpx; }
  .is-policy .ai-chat-composer { top: 1065.5rpx; }
  .is-follow-up .ai-chat-conversation { padding-top: 30rpx; }
  .is-follow-up .ai-chat-question__bubble { padding: 0 25rpx 0 24rpx; }
  .ai-chat-previous { display: flex; width: 560rpx; height: 144rpx; box-sizing: border-box; flex-direction: column; margin: 0 0 25rpx 95rpx; padding: 29rpx 23rpx 0; border: 2rpx solid #d7e2f1; border-radius: 19rpx; background: #f3f7ff; box-shadow: 0 7rpx 23rpx rgba(37, 58, 91, 0.04); }
  .ai-chat-previous__label { display: flex; width: 99rpx; height: 28rpx; align-items: center; justify-content: center; border-radius: 15rpx; background: #e9f1ff; color: #2462ed; font-size: 16rpx; font-weight: 800; line-height: 28rpx; }
  .ai-chat-previous__text { margin-top: 7rpx; color: #4f5d76; font-size: 18rpx; line-height: 31rpx; }
  .is-follow-up .ai-chat-card { height: 660rpx; }
  .ai-chat-follow-summary { display: block; margin-top: 17rpx; color: #54627a; font-size: 19.5rpx; line-height: 32rpx; }
  .ai-chat-follow-summary__strong { color: #245ee7; font-size: 20rpx; font-weight: 800; }
  .ai-chat-follow-chart { position: relative; display: flex; height: 278rpx; flex-direction: column; justify-content: space-around; margin: 15rpx 0 0 8rpx; }
  .ai-chat-follow-chart__grid { position: absolute; left: 136rpx; top: 0; width: 438rpx; height: 100%; }
  .ai-chat-follow-chart__grid > view { position: absolute; top: 0; height: 100%; border-left: 2rpx dashed #dce3ee; }
  .ai-chat-follow-chart__row { position: relative; z-index: 1; display: flex; height: 78rpx; align-items: center; color: #657187; font-size: 19rpx; }
  .ai-chat-follow-chart__row > text { width: 136rpx; box-sizing: border-box; padding-right: 16rpx; text-align: right; }
  .ai-chat-follow-chart__track { width: 438rpx; height: 73rpx; }
  .ai-chat-follow-chart__bar { height: 73rpx; border-radius: 0 8rpx 8rpx 0; background: #2b62eb; }
  .ai-chat-follow-insights { display: flex; flex-direction: column; margin: 17rpx 0 0 10rpx; color: #5a6780; font-size: 17.5rpx; line-height: 32rpx; }
  .is-follow-up .ai-chat-evidence { margin-top: 19rpx; }
  .is-follow-up .ai-chat-composer { top: 1236rpx; }
</style>
