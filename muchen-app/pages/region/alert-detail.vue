<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f8f9fd' }">
    <alert-detail-prototype-canvas
      v-if="isPrototypeCanvas"
      @back="goBack"
      @transfer="transferAlert"
      @ask-assistant="askAssistant"
    />
    <view v-else-if="liveErrorMessage" class="alert-detail-live-empty">
      <s-empty
        icon="/static/internet-empty.png"
        :text="liveErrorMessage"
        actionText="重新加载"
        :showAction="true"
        paddingTop="220"
        @clickAction="loadLiveData"
      />
    </view>
    <view v-else class="alert-detail-page">
      <view class="alert-detail-header">
        <view
          class="alert-detail-header__back"
          role="button"
          tabindex="0"
          aria-label="返回"
          @tap="goBack"
          @keydown.enter.stop.prevent="goBack"
          @keydown.space.stop.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="56" color="#071b3f" />
        </view>
        <view class="alert-detail-heading">
          <text class="alert-detail-heading__title">预警详情</text>
          <text class="alert-detail-heading__subtitle">{{ fixture.indicatorName }}</text>
        </view>
        <view class="alert-detail-header__badge">紧急</view>
      </view>

      <main class="alert-detail-main">
        <section class="alert-detail-hero">
          <text class="alert-detail-hero__period">{{ fixture.periodLabel }}</text>
          <view class="alert-detail-hero__value">
            <text>{{ fixture.currentValue }}</text>
            <text class="alert-detail-hero__unit">{{ fixture.currentUnit }}</text>
          </view>
          <view class="alert-detail-hero__trend">
            <uni-icons type="arrowdown" size="35" color="#f2c5c1" />
            <text>{{ fixture.changeSummary }}</text>
          </view>
        </section>

        <section class="alert-detail-metrics">
          <view class="alert-detail-metric">
            <text class="alert-detail-metric__label">目标值</text>
            <text class="alert-detail-metric__value is-danger">{{ fixture.targetValue }}</text>
            <text class="alert-detail-metric__meta">{{ fixture.targetMeta }}</text>
          </view>
          <view class="alert-detail-metric">
            <text class="alert-detail-metric__label">历史分位</text>
            <text class="alert-detail-metric__value">{{ fixture.historyPercentile }}</text>
            <text class="alert-detail-metric__meta">{{ fixture.historyMeta }}</text>
          </view>
          <view class="alert-detail-metric">
            <text class="alert-detail-metric__label">影响等级</text>
            <text class="alert-detail-metric__value is-danger">{{ fixture.impactLevel }}</text>
            <text class="alert-detail-metric__meta">{{ fixture.impactMeta }}</text>
          </view>
        </section>

        <section class="alert-detail-card trend-card">
          <view class="alert-detail-card__title-row">
            <view class="alert-detail-section-title">
              <view class="alert-detail-section-title__bar" />
              <text>{{ fixture.trend.title }}</text>
            </view>
            <text class="alert-detail-card__aside">{{ fixture.trend.scope }}</text>
          </view>

          <view class="trend-chart">
            <view class="trend-chart__y-axis">
              <text v-for="tick in fixture.trend.yTicks" :key="tick">{{ tick }}</text>
            </view>
            <view class="trend-chart__plot">
              <view
                v-for="tick in fixture.trend.yTicks"
                :key="`grid-${tick}`"
                class="trend-chart__grid"
                :style="{ top: `${tickTop(tick)}%` }"
              />
              <view
                class="trend-chart__target"
                :style="{ top: `${valueToTop(fixture.trend.targetValue)}%` }"
              />
              <view
                v-for="segment in actualSegments"
                :key="`actual-${segment.index}`"
                class="trend-chart__segment is-actual"
                :style="segment.style"
              />
              <view
                v-for="point in actualPoints"
                :key="point.index"
                class="trend-chart__point"
                :style="{ left: `${point.left}%`, top: `${point.top}%` }"
              />
            </view>
          </view>
          <view class="trend-chart__x-axis">
            <text v-for="month in fixture.trend.months" :key="month">{{ month }}</text>
          </view>
          <view class="trend-chart__legend">
            <view class="trend-chart__legend-item">
              <view class="trend-chart__legend-line is-actual" />
              <text>{{ fixture.trend.actualLabel }}</text>
            </view>
            <view class="trend-chart__legend-item">
              <view class="trend-chart__legend-line is-target" />
              <text>{{ fixture.trend.targetLabel }}</text>
            </view>
          </view>
        </section>

        <section class="alert-detail-card analysis-card">
          <view class="analysis-card__head">
            <view class="analysis-card__title">
              <view class="analysis-card__robot" aria-hidden="true">
                <view class="analysis-card__robot-antenna">
                  <view class="analysis-card__robot-tip" />
                </view>
                <view class="analysis-card__robot-face">
                  <view class="analysis-card__robot-eye" />
                  <view class="analysis-card__robot-eye" />
                  <view class="analysis-card__robot-mouth" />
                </view>
              </view>
              <text>AI原因研判</text>
            </view>
            <text class="analysis-card__confidence">可信度{{ fixture.confidence }}</text>
          </view>
          <view class="analysis-card__list">
            <view v-for="cause in fixture.causes" :key="cause.label" class="analysis-card__item">
              <text class="analysis-card__dot">•</text>
              <text>
                <text class="analysis-card__label">{{ cause.label }}：</text>{{ cause.text }}
              </text>
            </view>
          </view>
        </section>

        <section class="alert-detail-card action-card">
          <view class="alert-detail-section-title">
            <view class="alert-detail-section-title__bar" />
            <text>建议行动</text>
          </view>
          <view class="action-card__list">
            <view v-for="(action, index) in fixture.actions" :key="action" class="action-card__item">
              <text class="action-card__number">{{ index + 1 }}</text>
              <text class="action-card__copy">{{ action }}</text>
            </view>
          </view>
        </section>

        <button
          class="alert-detail-transfer"
          role="button"
          tabindex="0"
          aria-label="转交责任部门"
          @tap="transferAlert"
          @keydown.enter.stop.prevent="transferAlert"
          @keydown.space.stop.prevent="transferAlert"
        >
          <text>转交责任部门</text>
          <uni-icons
            class="alert-detail-transfer__icon"
            type="paperplane"
            size="40"
            color="#ffffff"
          />
        </button>

        <button
          class="alert-detail-ai"
          role="button"
          tabindex="0"
          aria-label="继续问 AI"
          @tap="askAssistant"
          @keydown.enter.stop.prevent="askAssistant"
          @keydown.space.stop.prevent="askAssistant"
        >
          <uni-icons
            class="alert-detail-ai__icon"
            type="chatbubble"
            size="35"
            color="#286cea"
          />
          <text>继续问 AI</text>
        </button>
      </main>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createAlertDetailFixture } from '@/region/mock/alert-detail';
  import { loadAlertDetailFixture } from '@/region/shared/alert-detail-live';
  import AlertDetailPrototypeCanvas from '@/region/components/alert-detail-prototype-canvas.vue';

  const routeOptions = ref({});
  const fixture = ref(createAlertDetailFixture());
  const isPrototypeVisual = ref(false);
  const liveErrorMessage = ref('');
  const isPrototypeCanvas = computed(() => isPrototypeVisual.value);

  const chartMax = 12;
  const chartMin = 0;
  const valueToTop = (value) => ((chartMax - value) / (chartMax - chartMin)) * 100;
  const tickTop = (value) => valueToTop(value);
  const createPoints = (values) => {
    const step = values.length > 1 ? 100 / (values.length - 1) : 0;
    return values.map((value, index) => ({
      index,
      value,
      left: index * step,
      top: valueToTop(value),
    }));
  };
  const createSegments = (points) =>
    points.slice(0, -1).map((point, index) => {
      const next = points[index + 1];
      const deltaX = next.left - point.left;
      const deltaY = next.top - point.top;
      const scaledY = deltaY * 0.45;
      const width = Math.sqrt(deltaX ** 2 + scaledY ** 2);
      const angle = Math.atan2(scaledY, deltaX) * (180 / Math.PI);
      return {
        index,
        style: {
          left: `${point.left}%`,
          top: `${point.top}%`,
          width: `${width}%`,
          transform: `rotate(${angle}deg)`,
        },
      };
    });

  const actualPoints = computed(() => createPoints(fixture.value.trend.values));
  const actualSegments = computed(() => createSegments(actualPoints.value));

  const goBack = () => {
    sheep.$router.go('/pages/region/alerts', { prototypeScene: 'all' });
  };
  const transferAlert = () => {
    sheep.$router.go('/pages/region/alert-receipt', {
      alertId: fixture.value.id,
      departmentId: 'development',
      status: 'processing',
      sentAt: '2026-07-27 10:42',
    });
  };
  const askAssistant = () => {
    sheep.$router.go('/pages/region/ai-chat', {
      source: 'alert-detail',
      alertId: fixture.value.id,
      question: '固定资产投资增长率为什么连续回落？',
    });
  };

  const loadLiveData = async () => {
    const result = await loadAlertDetailFixture(routeOptions.value, fixture.value);
    fixture.value = result.fixture;
    liveErrorMessage.value = result.error?.message || '';
  };

  onLoad(async (options = {}) => {
    routeOptions.value = options || {};
    fixture.value = createAlertDetailFixture(routeOptions.value);
    isPrototypeVisual.value = options?.prototypeVisual === '1';
    liveErrorMessage.value = '';
    if (!isPrototypeVisual.value) await loadLiveData();
  });
</script>

<style lang="scss" scoped>
  .alert-detail-page {
    min-height: 2230px;
    background: #f8f9fd;
    color: #071b3f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
    filter: contrast(0.98) saturate(0.8) brightness(1.02);
  }

  .alert-detail-live-empty {
    min-height: 2230px;
    box-sizing: border-box;
    background: #f8f9fd;
  }

  .alert-detail-header {
    position: relative;
    display: flex;
    height: 117rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e4e9ef;
    background: #ffffff;
  }

  .alert-detail-header__back {
    position: absolute;
    left: 33rpx;
    display: flex;
    width: 58rpx;
    height: 62rpx;
    align-items: center;
    justify-content: flex-start;
  }

  .alert-detail-heading {
    display: flex;
    align-items: center;
    flex-direction: column;
    transform: translateX(-34rpx);
  }

  .alert-detail-heading__title {
    color: #071b3f;
    font-size: 32rpx;
    font-weight: 700;
    line-height: 43rpx;
    transform: translate(-1px, calc(5rpx - 1px)) scaleX(1.007);
    transform-origin: center;
  }

  .alert-detail-heading__subtitle {
    margin-top: 5rpx;
    color: #9aa2ad;
    font-size: 19rpx;
    line-height: 31rpx;
    transform: translateX(-1px);
  }

  .alert-detail-header__badge {
    position: absolute;
    right: 22rpx;
    top: 39rpx;
    min-width: 67rpx;
    height: 43rpx;
    box-sizing: border-box;
    border: 2rpx solid #f2cdca;
    border-radius: 24rpx;
    background: #fff9f8;
    color: #e14b45;
    font-size: 17rpx;
    font-weight: 700;
    line-height: 39rpx;
    text-align: center;
  }

  .alert-detail-main {
    padding: 28rpx 23rpx 51rpx;
  }

  .alert-detail-hero {
    height: 231rpx;
    box-sizing: border-box;
    padding: 44rpx 34rpx 0;
    border-radius: 22rpx;
    background:
      radial-gradient(circle at 87% 19%, rgba(194, 71, 55, 0.34) 0, rgba(194, 71, 55, 0) 34%),
      linear-gradient(113deg, #5c161b 0%, #782025 49%, #b14337 100%);
    color: #fff;
  }

  .alert-detail-hero__period {
    display: block;
    font-size: 17rpx;
    letter-spacing: 1rpx;
    line-height: 28rpx;
    transform: translate(-1px, -1px) scale(0.97, 0.94);
    transform-origin: left center;
  }

  .alert-detail-hero__value {
    display: flex;
    align-items: flex-end;
    margin-top: 12rpx;
    font-size: 67rpx;
    font-weight: 800;
    letter-spacing: 0;
    line-height: 70rpx;
    transform: translateX(-2px) scaleY(0.95);
    transform-origin: left center;
  }

  .alert-detail-hero__unit {
    margin: 0 0 8rpx 7rpx;
    font-size: 24rpx;
    font-weight: 700;
    line-height: 29rpx;
  }

  .alert-detail-hero__trend {
    display: flex;
    align-items: center;
    gap: 8rpx;
    margin-top: 12rpx;
    color: #f5cfca;
    font-size: 17rpx;
    line-height: 22rpx;
  }

  .alert-detail-hero__trend > text {
    transform: translate(4px, 4px) scaleY(1.05);
    transform-origin: left center;
  }

  .alert-detail-metrics {
    display: grid;
    overflow: hidden;
    height: 144rpx;
    margin-top: 22rpx;
    grid-template-columns: 33.58% 33.33% 33.09%;
    border: 2rpx solid #dbe3eb;
    border-radius: 22rpx;
    background: #fff;
  }

  .alert-detail-metric {
    display: flex;
    min-width: 0;
    box-sizing: border-box;
    flex-direction: column;
    justify-content: center;
    padding: 0 22rpx;
    border-right: 2rpx solid #e2e8ef;
  }

  .alert-detail-metric:last-child {
    border-right: 0;
  }

  .alert-detail-metric__label {
    color: #8b93a1;
    font-size: 15rpx;
    line-height: 22rpx;
    transform: translateX(-1px);
    transform-origin: left center;
  }

  .alert-detail-metric__value {
    margin-top: 5rpx;
    color: #071b3f;
    font-size: 38rpx;
    font-weight: 800;
    line-height: 42rpx;
    transform-origin: left top;
  }

  .alert-detail-metric:nth-child(1) .alert-detail-metric__value {
    transform: scale(0.99, 0.96);
  }

  .alert-detail-metric:nth-child(2) .alert-detail-metric__value {
    transform: translateX(-1px) scale(1.05, 0.96);
  }

  .alert-detail-metric:nth-child(3) .alert-detail-metric__value {
    transform: translateX(-1px) scale(0.94, 0.96);
  }

  .alert-detail-metric__value.is-danger {
    color: #e14b45;
  }

  .alert-detail-metric__meta {
    margin-top: 8rpx;
    color: #8d96a3;
    font-size: 14rpx;
    line-height: 20rpx;
    transform: translate(-1px, -2px) scale(0.97, 0.9);
    transform-origin: left center;
  }

  .alert-detail-card {
    box-sizing: border-box;
    margin-top: 24rpx;
    border: 2rpx solid #dce5ef;
    border-radius: 22rpx;
    background: #ffffff;
    box-shadow: 0 4rpx 13rpx rgba(40, 68, 103, 0.04);
  }

  .alert-detail-card__title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .alert-detail-card__aside {
    color: #8b94a0;
    font-size: 20rpx;
    line-height: 28rpx;
  }

  .alert-detail-section-title {
    display: flex;
    align-items: center;
    color: #071b3f;
    font-size: 30rpx;
    font-weight: 800;
    letter-spacing: 0;
    line-height: 42rpx;
  }

  .alert-detail-section-title__bar {
    width: 6rpx;
    height: 41rpx;
    margin-right: 15rpx;
    border-radius: 5rpx;
    background: #1f73ff;
  }

  .trend-card {
    height: 492rpx;
    margin-top: 23rpx;
    padding: 32rpx 25rpx 27rpx;
  }

  .trend-chart {
    display: flex;
    height: 287rpx;
    margin-top: 24rpx;
  }

  .trend-chart__y-axis {
    display: flex;
    width: 53rpx;
    align-items: flex-end;
    flex-direction: column;
    justify-content: space-between;
    padding-bottom: 2rpx;
    color: #828d9a;
    font-size: 20rpx;
    line-height: 25rpx;
  }

  .trend-chart__plot {
    position: relative;
    flex: 1;
    margin: 12rpx 11rpx 0 17rpx;
  }

  .trend-chart__grid {
    position: absolute;
    right: 0;
    left: 0;
    height: 0;
    border-top: 2rpx dashed #f0d7d8;
  }

  .trend-chart__segment {
    position: absolute;
    height: 4rpx;
    border-radius: 5rpx;
    transform-origin: left center;
  }

  .trend-chart__target {
    position: absolute;
    right: 0;
    left: 0;
    height: 0;
    border-top: 3rpx dashed #efaaa8;
  }

  .trend-chart__segment.is-actual {
    background: #e44943;
  }

  .trend-chart__segment.is-target {
    height: 3rpx;
    background: #a7b6d0;
    opacity: 0.95;
  }

  .trend-chart__point {
    position: absolute;
    z-index: 2;
    width: 12rpx;
    height: 12rpx;
    box-sizing: border-box;
    margin: -6rpx 0 0 -6rpx;
    border: 3rpx solid #fff;
    border-radius: 50%;
    background: #e44943;
    box-shadow: 0 0 0 3rpx #e44943;
  }

  .trend-chart__x-axis {
    display: flex;
    justify-content: space-between;
    margin: 10rpx 21rpx 0 56rpx;
    color: #8993a0;
    font-size: 20rpx;
    line-height: 28rpx;
  }

  .trend-chart__legend {
    display: flex;
    justify-content: center;
    gap: 27rpx;
    margin-top: 21rpx;
    color: #727d8c;
    font-size: 18rpx;
    line-height: 24rpx;
  }

  .trend-chart__legend-item {
    display: flex;
    align-items: center;
    gap: 9rpx;
  }

  .trend-chart__legend-line {
    width: 30rpx;
    height: 5rpx;
    border-radius: 5rpx;
  }

  .trend-chart__legend-line.is-actual {
    background: #e44943;
  }

  .trend-chart__legend-line.is-target {
    height: 3rpx;
    background: #9cafcd;
  }

  .analysis-card {
    min-height: 250rpx;
    margin-top: 24rpx;
    padding: 30rpx 30rpx 29rpx;
    border-color: #efcfc9;
    background: #fff8f8;
  }

  .analysis-card__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .analysis-card__title {
    display: flex;
    align-items: center;
    gap: 18rpx;
    color: #071b3f;
    font-size: 25rpx;
    font-weight: 800;
    line-height: 38rpx;
  }

  .analysis-card__title > text {
    transform: translate(-3px, -2px);
  }

  .analysis-card__robot {
    position: relative;
    width: 39rpx;
    height: 39rpx;
    flex: 0 0 39rpx;
    transform: translate(1px, -1px) scale(0.87, 0.85);
    transform-origin: left top;
  }

  .analysis-card__robot-antenna {
    position: absolute;
    top: 0;
    left: 18rpx;
    width: 3rpx;
    height: 10rpx;
    border-radius: 3rpx;
    background: #e24b45;
  }

  .analysis-card__robot-tip {
    position: absolute;
    top: -2rpx;
    left: -2rpx;
    width: 7rpx;
    height: 7rpx;
    border-radius: 50%;
    background: #e24b45;
  }

  .analysis-card__robot-face {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    height: 28rpx;
    box-sizing: border-box;
    align-items: flex-start;
    justify-content: space-evenly;
    padding-top: 7rpx;
    border: 3rpx solid #e24b45;
    border-radius: 6rpx;
  }

  .analysis-card__robot-eye {
    width: 4rpx;
    height: 4rpx;
    border-radius: 50%;
    background: #e24b45;
  }

  .analysis-card__robot-mouth {
    position: absolute;
    right: 8rpx;
    bottom: 5rpx;
    left: 8rpx;
    height: 3rpx;
    border-radius: 3rpx;
    background: #e24b45;
  }

  .analysis-card__confidence {
    min-width: 108rpx;
    height: 40rpx;
    box-sizing: border-box;
    border: 2rpx solid #efd0ce;
    border-radius: 22rpx;
    background: #fff;
    color: #de5552;
    font-size: 18rpx;
    font-weight: 700;
    line-height: 36rpx;
    text-align: center;
    transform: translate(-3px, -3px);
  }

  .analysis-card__list {
    margin-top: 8rpx;
    padding-left: 8rpx;
  }

  .analysis-card__item {
    display: flex;
    gap: 10rpx;
    color: #5f6275;
    font-size: 17rpx;
    font-weight: 400;
    line-height: 42rpx;
    transform: translate(1px, -1px) scale(1.013, 1.03);
    transform-origin: left center;
  }

  .analysis-card__item:first-child {
    transform: translate(1px, -1px) scale(1.013, 1.03);
  }

  .analysis-card__dot {
    color: #13244b;
    font-weight: 800;
  }

  .analysis-card__label {
    color: #4c5365;
    font-weight: 700;
  }

  .action-card {
    min-height: 342rpx;
    margin-top: 22rpx;
    padding: 32rpx 25rpx 24.5rpx;
  }

  .action-card__list {
    margin-top: 22rpx;
    border-top: 2rpx solid #e3ebf3;
  }

  .action-card__item {
    display: flex;
    min-height: 72rpx;
    align-items: center;
    border-bottom: 2rpx solid #e3ebf3;
  }

  .action-card__number {
    display: flex;
    width: 42rpx;
    height: 42rpx;
    align-items: center;
    justify-content: center;
    border-radius: 12rpx;
    background: #edf5ff;
    color: #276cf0;
    font-size: 18rpx;
    font-weight: 800;
  }

  .action-card__copy {
    flex: 1;
    margin-left: 19rpx;
    color: #596577;
    font-size: 17rpx;
    line-height: 31rpx;
    transform: translateY(-3px) scaleX(1.013);
    transform-origin: left center;
  }

  .action-card__item:first-child .action-card__copy {
    transform: translateY(-3px) scale(1.013, 0.96);
  }

  .action-card__item:last-child .action-card__copy {
    transform: translateY(-2px) scale(1.013, 1.06);
  }

  .alert-detail-transfer,
  .alert-detail-ai {
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: 100%;
    padding: 0;
    border-radius: 12rpx;
    border-width: 0;
    font-weight: 800;
    outline: none;
  }

  .alert-detail-transfer {
    position: relative;
    top: -2px;
    height: 81rpx;
    gap: 15rpx;
    margin-top: 25.5rpx;
    background: #f84637;
    color: #fff;
    font-size: 26rpx;
    line-height: 32rpx;
    margin-bottom: -2rpx;
  }

  .alert-detail-transfer > text {
    transform: translate(2px, 1px) scale(0.948, 0.93);
  }

  .alert-detail-transfer__icon {
    transform: translate(-7px, 1px) scaleX(1.1);
  }

  .alert-detail-ai {
    height: 75rpx;
    gap: 12rpx;
    margin-top: 23rpx;
    border: 2rpx solid #d4e3f2;
    background: #fff;
    color: #286cea;
    font-size: 23rpx;
    line-height: 31rpx;
  }

  .alert-detail-ai > text {
    transform: translate(1px, 1px) scale(0.99, 0.96);
    transform-origin: center bottom;
  }

  .alert-detail-ai__icon {
    transform: translateY(3px) scaleX(1.1);
  }
</style>
