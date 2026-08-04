<template>
  <s-layout navbar="none" :tabbar="''" :bgStyle="pageBackground">
    <indicator-detail-prototype-canvas v-if="isPrototypeCanvas" @back="goBack" @toggle-range="toggleRange" @followup="openFollowup" />
    <s-empty v-else-if="liveErrorMessage" class="indicator-detail-live-empty" icon="/static/internet-empty.png" :text="liveErrorMessage" actionText="重新加载" :showAction="true" paddingTop="220" @clickAction="loadIndicatorDetailData" />
    <view v-else class="indicator-detail-page">
      <view class="indicator-detail-header">
        <view
          class="indicator-detail-header__back"
          role="button"
          tabindex="0"
          aria-label="返回"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrow-left" size="54" color="#10223f" />
        </view>
        <view class="indicator-detail-header__copy">
          <text class="indicator-detail-header__title">{{ fixture.header.title }}</text>
          <text class="indicator-detail-header__subtitle">{{ fixture.header.subtitle }}</text>
        </view>
        <view class="indicator-detail-header__badge">{{ fixture.header.badge }}</view>
      </view>
      <s-empty
        v-if="!fixture"
        icon="/static/data-empty.png"
        text="暂无指标详情"
        paddingTop="160"
      />
      <view v-else class="indicator-detail-content">
        <view class="indicator-detail-summary">
          <view class="indicator-detail-summary__head">
            <view class="indicator-detail-summary__status">{{ fixture.summary.status }}</view>
            <text class="indicator-detail-summary__period">{{ fixture.summary.period }}</text>
          </view>
          <view class="indicator-detail-summary__metric">
            <text class="indicator-detail-summary__value">{{ fixture.summary.value }}</text>
            <text class="indicator-detail-summary__unit">{{ fixture.summary.unit }}</text>
          </view>
          <view class="indicator-detail-summary__signals">
            <view class="indicator-detail-summary__signal">
              <text class="indicator-detail-summary__trend cicon-drop-up" aria-hidden="true"></text>
              <text>同比</text>
              <text class="is-accent">{{ fixture.summary.yearOnYear }}</text>
            </view>
            <view class="indicator-detail-summary__signal">
              <text>目标进度</text>
              <text class="is-accent">{{ fixture.summary.targetProgress }}</text>
            </view>
          </view>
          <view class="indicator-detail-summary__foot">
            <text>更新时间：{{ fixture.summary.updatedAt }}</text>
            <text>数据来源：{{ fixture.summary.source }}</text>
          </view>
        </view>
        <uni-card
          class="indicator-detail-card indicator-detail-trend"
          margin="0"
          spacing="0"
          padding="0"
          :border="false"
          :is-shadow="false"
        >
          <view class="indicator-detail-heading">
            <view class="indicator-detail-heading__accent"></view>
            <text>{{ fixture.trend.title }}</text>
            <view
              class="indicator-detail-trend__range"
              role="button"
              tabindex="0"
              aria-label="切换趋势周期"
              aria-live="polite"
              @tap="toggleRange"
              @keydown.enter.prevent="toggleRange"
              @keydown.space.prevent="toggleRange"
            >
              <text>{{ currentRangeLabel }}</text>
              <uni-icons type="bottom" size="24" color="#79818d" />
            </view>
          </view>
          <view class="indicator-detail-chart" aria-label="地区生产总值季度增速趋势">
            <view
              v-for="tick in chartTicks"
              :key="tick"
              class="indicator-detail-chart__tick"
              :style="{ top: tickTop(tick) }"
            >
              <text>{{ tick }}</text>
              <view class="indicator-detail-chart__gridline"></view>
            </view>
            <view class="indicator-detail-chart__plot">
              <view
                v-for="segment in trendSegments"
                :key="segment.key"
                class="indicator-detail-chart__segment"
                :style="segment.style"
              ></view>
              <view
                v-for="point in chartPoints"
                :key="point.period"
                class="indicator-detail-chart__point"
                :style="point.style"
                :aria-label="`${point.period} ${point.value}`"
              ></view>
            </view>
            <view class="indicator-detail-chart__labels">
              <text v-for="point in chartPoints" :key="point.period">{{ point.period }}</text>
            </view>
          </view>
          <view class="indicator-detail-trend__insight">
            <text class="cicon-magic" aria-hidden="true"></text>
            <text>{{ fixture.trend.insight }}</text>
          </view>
        </uni-card>

        <uni-card
          class="indicator-detail-card indicator-detail-comparison"
          margin="0"
          spacing="0"
          padding="0"
          :border="false"
          :is-shadow="false"
        >
          <view class="indicator-detail-heading">
            <view class="indicator-detail-heading__accent"></view>
            <text>{{ fixture.comparison.title }}</text>
          </view>
          <view class="indicator-detail-comparison__rows">
            <view
              v-for="row in fixture.comparison.rows"
              :key="row.key"
              class="indicator-detail-comparison__row"
            >
              <text class="indicator-detail-comparison__label">{{ row.label }}</text>
              <su-progress
                class="indicator-detail-comparison__progress"
                :percentage="row.progress"
                :stroke-width="14"
                :no-data="true"
                :bg-color="
                  row.tone === 'primary'
                    ? 'linear-gradient(90deg, #246cf4 0%, #55cbd9 100%)'
                    : '#a8bad0'
                "
                in-bg-color="#eef1f7"
              />
              <text class="indicator-detail-comparison__value">{{ row.value }}</text>
              <text class="indicator-detail-comparison__rank">{{ row.rank }}</text>
            </view>
          </view>
        </uni-card>

        <uni-card
          class="indicator-detail-card indicator-detail-interpretation"
          margin="0"
          spacing="0"
          padding="0"
          :border="false"
          :is-shadow="false"
        >
          <view class="indicator-detail-interpretation__heading">
            <text
              class="indicator-detail-interpretation__icon cicon-android"
              aria-hidden="true"
            ></text>
            <text class="indicator-detail-interpretation__title">
              {{ fixture.interpretation.title }}
            </text>
            <text class="indicator-detail-interpretation__confidence">
              {{ fixture.interpretation.confidence }}
            </text>
          </view>
          <text class="indicator-detail-interpretation__description">
            {{ fixture.interpretation.description }}
          </text>
          <view class="indicator-detail-interpretation__bullets">
            <view v-for="bullet in fixture.interpretation.bullets" :key="bullet">
              <text>•</text>
              <text>{{ bullet }}</text>
            </view>
          </view>
          <view
            class="indicator-detail-interpretation__action"
            role="button"
            tabindex="0"
            aria-label="追问这个指标"
            @tap="openFollowup"
            @keydown.enter.prevent="openFollowup"
            @keydown.space.prevent="openFollowup"
          >
            <text class="cicon-chat-o" aria-hidden="true"></text>
            <text>{{ fixture.interpretation.action }}</text>
            <uni-icons type="right" size="29" color="#1763df" />
          </view>
        </uni-card>

        <uni-card
          class="indicator-detail-card indicator-detail-definition"
          margin="0"
          spacing="0"
          padding="0"
          :border="false"
          :is-shadow="false"
        >
          <view class="indicator-detail-heading">
            <view class="indicator-detail-heading__accent"></view>
            <text>{{ fixture.definitions.title }}</text>
          </view>
          <view class="indicator-detail-definition__rows">
            <view
              v-for="row in fixture.definitions.rows"
              :key="row.label"
              class="indicator-detail-definition__row"
            >
              <text>{{ row.label }}</text>
              <text>{{ row.value }}</text>
            </view>
          </view>
        </uni-card>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import { createIndicatorDetailFixture } from '@/region/mock/indicator-detail';
  import IndicatorDetailPrototypeCanvas from '@/region/components/indicator-detail-prototype-canvas.vue';
  import { loadIndicatorDetailFixture } from '@/region/shared/indicator-detail-live';

  uni.hideTabBar({ fail: () => {} });

  const CHART_WIDTH = 645;
  const CHART_HEIGHT = 316;
  const CHART_MAX = 8;
  const pageBackground = Object.freeze({ backgroundColor: '#f8f9fc' });
  const chartTicks = Object.freeze([8, 6, 4, 2, 0]);
  const fixture = ref(createIndicatorDetailFixture());
  const currentRange = ref(fixture.value.trend.initialRange);
  const isPrototypeVisual = ref(false);
  const routeOptions = ref({}); const liveErrorMessage = ref('');
  const isPrototypeCanvas = computed(() => isPrototypeVisual.value && currentRange.value === 'six');
  const currentRangeLabel = computed(
    () =>
      fixture.value.trend.ranges.find((range) => range.key === currentRange.value)?.label ||
      fixture.value.trend.ranges[0].label,
  );
  const visibleTrendPoints = computed(() =>
    currentRange.value === 'four'
      ? fixture.value.trend.points.slice(-4)
      : [...fixture.value.trend.points],
  );
  const chartPoints = computed(() => {
    const count = visibleTrendPoints.value.length;
    const step = count > 1 ? CHART_WIDTH / (count - 1) : 0;
    return visibleTrendPoints.value.map((point, index) => ({
      ...point,
      x: index * step,
      y: ((CHART_MAX - point.value) / CHART_MAX) * CHART_HEIGHT,
      style: Object.freeze({
        left: `${index * step - 8}px`,
        top: `${((CHART_MAX - point.value) / CHART_MAX) * CHART_HEIGHT - 8}px`,
      }),
    }));
  });
  const trendSegments = computed(() =>
    chartPoints.value.slice(0, -1).map((point, index) => {
      const nextPoint = chartPoints.value[index + 1];
      const horizontalDistance = nextPoint.x - point.x;
      const verticalDistance = nextPoint.y - point.y;
      return {
        key: `${point.period}-${nextPoint.period}`,
        style: Object.freeze({
          left: `${point.x}px`,
          top: `${point.y}px`,
          width: `${Math.hypot(horizontalDistance, verticalDistance)}px`,
          transform: `rotate(${Math.atan2(verticalDistance, horizontalDistance)}rad)`,
        }),
      };
    }),
  );

  const tickTop = (tick) => `${((CHART_MAX - tick) / CHART_MAX) * CHART_HEIGHT}px`;

  const toggleRange = () => {
    currentRange.value = currentRange.value === 'six' ? 'four' : 'six';
  };
  const fallbackToCategory = () =>
    uni.redirectTo({ url: '/pages/region/department-category?prototypeVisual=1' });
  const goBack = () => {
    if (getCurrentPages().length <= 1) return fallbackToCategory();
    return uni.navigateBack({ fail: fallbackToCategory });
  };
  const openFollowup = () =>
    uni.navigateTo({
      url: '/pages/region/ai-chat?prototypeScene=indicator-answer&prototypeVisual=1&indicator=GDP',
    });
  const loadIndicatorDetailData = async () => { const result = await loadIndicatorDetailFixture(routeOptions.value); fixture.value = result.fixture; currentRange.value = fixture.value.trend.initialRange; liveErrorMessage.value = result.error?.message || ''; };
  onLoad((options = {}) => {
    routeOptions.value = options || {}; const nextFixture = createIndicatorDetailFixture(routeOptions.value); fixture.value = nextFixture; currentRange.value = nextFixture.trend.initialRange; isPrototypeVisual.value = routeOptions.value.prototypeVisual === '1'; liveErrorMessage.value = ''; if (!isPrototypeVisual.value) void loadIndicatorDetailData();
  });
</script>
<style lang="scss" scoped>
  .indicator-detail-page {
    min-height: 100vh;
    box-sizing: border-box;
    background: #f8f9fc;
    color: #10223f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .indicator-detail-live-empty { min-height: 2230px; box-sizing: border-box; background: #f8f9fd; }
  .indicator-detail-header {
    position: relative;
    display: flex;
    height: 118rpx;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    border-bottom: 2rpx solid #e5e9ef;
    background: #ffffff;
    font-weight: 300;
  }

  .indicator-detail-header__back {
    position: absolute;
    left: 35rpx;
    top: 33rpx;
    display: flex;
    width: 48rpx;
    height: 48rpx;
    align-items: center;
    justify-content: center;
    transform: translate(-2px, 2px);
  }

  .indicator-detail-header__copy {
    position: absolute;
    left: 45.4%;
    display: flex;
    align-items: center;
    flex-direction: column;
    transform: translate(-50%, -1px);
  }

  .indicator-detail-header__title {
    font-size: 32rpx;
    font-weight: 600;
    line-height: 45rpx;
  }

  .indicator-detail-header__subtitle {
    color: #7c8089;
    font-size: 20.5px;
    line-height: 28rpx;
  }

  .indicator-detail-header__badge {
    position: absolute;
    right: 23rpx;
    top: 37rpx;
    min-width: 99rpx;
    box-sizing: border-box;
    border: 1px solid #c9d9f8;
    border-radius: 12rpx;
    padding: 9rpx 14rpx;
    background: #f2f6ff;
    color: #2366df;
    font-size: 17rpx;
    font-weight: 600;
    line-height: 24rpx;
    text-align: center;
    transform: translateY(1px);
  }

  .indicator-detail-content {
    box-sizing: border-box;
    padding: 27rpx 23rpx 42rpx;
  }

  .indicator-detail-summary {
    height: 294rpx;
    box-sizing: border-box;
    border-radius: 23rpx;
    padding: 34rpx 33rpx;
    background: linear-gradient(135deg, #051550 0%, #0e2d7d 50%, #1a4eb1 100%);
    color: #ffffff;
  }

  .indicator-detail-summary__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .indicator-detail-summary__status {
    border: 2rpx solid rgba(91, 190, 164, 0.26);
    border-radius: 24rpx;
    padding: 7rpx 13rpx;
    background: #f0faf7;
    color: #3f8f80;
    font-size: 17rpx;
    font-weight: 600;
    line-height: 20rpx;
    transform: translateY(-1px);
  }

  .indicator-detail-summary__period {
    color: rgba(228, 235, 249, 0.64);
    font-size: 17rpx;
  }

  .indicator-detail-summary__metric {
    display: flex;
    align-items: baseline;
    margin-top: 20rpx;
    margin-left: 4rpx;
    transform: translate(-3px, 3px);
  }

  .indicator-detail-summary__value {
    font-size: 73px;
    font-weight: 600;
    line-height: 70rpx;
    letter-spacing: 1rpx;
  }

  .indicator-detail-summary__unit {
    margin-left: 12rpx;
    font-size: 24rpx;
  }

  .indicator-detail-summary__signals {
    display: flex;
    align-items: center;
    gap: 43rpx;
    margin-top: 25rpx;
    font-size: 20rpx;
    font-weight: 300;
    transform: translate(-4px, 3px);
  }

  .indicator-detail-summary__signal {
    display: flex;
    align-items: center;
    gap: 8rpx;
  }

  .indicator-detail-summary__trend {
    font-size: 33px;
    transform: translateY(-1px);
  }

  .indicator-detail-summary__signal .is-accent {
    color: #73d5e4;
    font-weight: 600;
  }

  .indicator-detail-summary__foot {
    display: flex;
    gap: 27rpx;
    margin-top: 17rpx;
    color: rgba(222, 230, 247, 0.52);
    font-size: 15rpx;
    transform: translate(-1px, 6px);
  }

  .indicator-detail-card {
    box-sizing: border-box;
    overflow: hidden;
    margin: 26rpx 0 0 !important;
    border: 2rpx solid #dfe5ed;
    border-radius: 22rpx !important;
    padding: 0 !important;
    background: #ffffff;
    box-shadow: 0 8rpx 22rpx rgba(34, 61, 100, 0.04);
    letter-spacing: 0.15px;
  }

  .indicator-detail-card :deep(.uni-card__content) {
    padding: 0 !important;
  }

  .indicator-detail-heading {
    display: flex;
    height: 100rpx;
    align-items: center;
    padding: 0 24rpx;
    gap: 18px;
    color: #10223f;
    font-size: 34.5px;
    font-weight: 500;
    text-shadow: 0 0 0.2px currentColor;
  }

  .indicator-detail-heading__accent {
    width: 6rpx;
    height: 38rpx;
    border-radius: 4rpx;
    background: #276bf3;
  }

  .indicator-detail-trend {
    height: 539rpx;
    margin-top: 24rpx !important;
  }

  .indicator-detail-trend__range {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-left: auto;
    color: #7c8089;
    font-size: 22px;
    font-weight: 300;
    transform: translateX(-4px);
  }

  .indicator-detail-chart {
    position: relative;
    width: 741rpx;
    height: 333rpx;
    margin: 6rpx auto 0;
  }

  .indicator-detail-chart__tick {
    position: absolute;
    left: 44rpx;
    display: grid;
    width: 613rpx;
    align-items: center;
    grid-template-columns: 46rpx minmax(0, 1fr);
  }

  .indicator-detail-chart__tick > text {
    color: #818897;
    font-size: 18rpx;
    transform: translateY(-50%);
  }

  .indicator-detail-chart__gridline {
    height: 0;
    border-top: 2rpx dashed #dfe3ed;
  }

  .indicator-detail-chart__plot {
    position: absolute;
    left: 92rpx;
    top: 0;
    width: 645px;
    height: 316px;
    transform: translate(1px, 1px);
  }

  .indicator-detail-chart__segment {
    position: absolute;
    z-index: 2;
    height: 6px;
    border-radius: 5rpx;
    background: #286af0;
    transform-origin: 0 50%;
  }

  .indicator-detail-chart__point {
    position: absolute;
    z-index: 3;
    width: 15rpx;
    height: 15rpx;
    box-sizing: border-box;
    border: 5px solid #286af0;
    border-radius: 50%;
    background: #ffffff;
  }

  .indicator-detail-chart__labels {
    position: absolute;
    left: 92rpx;
    top: 328px;
    display: flex;
    width: 645px;
    justify-content: space-between;
    color: #818897;
    font-family: 'PingFang SC', sans-serif;
    font-size: 19px;
    font-weight: 300;
    letter-spacing: -0.2px;
    transform: translateX(-18rpx);
  }

  .indicator-detail-trend__insight {
    display: flex;
    height: 62rpx;
    align-items: center;
    box-sizing: border-box;
    gap: 13rpx;
    margin: 11rpx 25rpx 0;
    border-radius: 12rpx;
    padding: 0 17rpx;
    background: #f0f4ff;
    color: #2e65b8;
    font-size: 17rpx;
  }

  .indicator-detail-trend__insight .cicon-magic {
    font-size: 29rpx;
  }

  .indicator-detail-comparison {
    height: 304rpx;
    margin-top: 24rpx !important;
  }

  .indicator-detail-comparison__rows {
    display: flex;
    flex-direction: column;
    margin-top: -10rpx;
    padding: 4rpx 26rpx 0;
    position: relative;
    top: 2px;
  }

  .indicator-detail-comparison__row {
    display: grid;
    height: 69px;
    align-items: center;
    font-family: 'PingFang SC', sans-serif;
    grid-template-columns: 124rpx 408rpx 46rpx 39rpx;
  }

  .indicator-detail-comparison__label {
    color: #26364d;
    font-size: 19px;
  }

  .indicator-detail-comparison__progress {
    width: 357rpx;
    transform: translateX(-1px);
  }

  .indicator-detail-comparison__value {
    color: #15213a;
    font-size: 18rpx;
    font-weight: 600;
    text-align: right;
  }

  .indicator-detail-comparison__rank {
    color: #2668e9;
    font-size: 16rpx;
    text-align: right;
  }

  .indicator-detail-comparison__row:not(:first-child)
    .indicator-detail-comparison__label,
  .indicator-detail-comparison__row:not(:first-child)
    .indicator-detail-comparison__value {
    color: #747b87;
  }

  .indicator-detail-comparison__row:not(:first-child)
    .indicator-detail-comparison__label {
    font-weight: 400;
  }

  .indicator-detail-interpretation {
    height: 389rpx;
    border-color: #ceddf5;
    padding: 23rpx 27rpx 27rpx !important;
    background: #f8faff;
  }

  .indicator-detail-interpretation__heading {
    display: flex;
    height: 46rpx;
    align-items: center;
  }

  .indicator-detail-interpretation__icon {
    color: #2264e4;
    font-size: 36rpx;
  }

  .indicator-detail-interpretation__title {
    position: relative;
    top: 2px;
    margin-left: 22px;
    color: #10223f;
    font-size: 28.5px;
    font-weight: 600;
  }

  .indicator-detail-interpretation__confidence {
    margin-left: auto;
    border: 2rpx solid #c5d9fb;
    border-radius: 24rpx;
    padding: 8rpx 15rpx;
    color: #2969e6;
    font-size: 17rpx;
    line-height: 20rpx;
  }

  .indicator-detail-interpretation__description {
    display: block;
    margin-top: 18rpx;
    color: #59667a;
    font-family: 'PingFang SC', sans-serif;
    font-size: 21.6px;
    line-height: 37px;
    letter-spacing: 0.1px;
  }

  .indicator-detail-interpretation__bullets {
    margin-top: 17rpx;
    padding-left: 12rpx;
    color: #59667a;
    font-size: 19.5px;
    font-weight: 300;
    line-height: 36.5px;
    letter-spacing: 0.1px;
    transform: translateY(3px);
  }

  .indicator-detail-interpretation__bullets view {
    display: flex;
    gap: 9rpx;
  }

  .indicator-detail-interpretation__bullets view > text:first-child {
    transform: translateY(1px);
  }

  .indicator-detail-interpretation__action {
    display: flex;
    height: 76px;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    gap: 13rpx;
    margin-top: 24rpx;
    border: 1px solid #2469ed;
    border-radius: 12rpx;
    background: #ffffff;
    color: #1763df;
    font-size: 21.75px;
    font-weight: 600;
    letter-spacing: -0.1px;
    outline: 1px solid #2469ed;
    outline-offset: 0;
    transform: translateY(1px);
  }

  .indicator-detail-interpretation__action .cicon-chat-o {
    font-size: 29rpx;
  }

  .indicator-detail-definition {
    height: 406rpx;
    margin-top: 24rpx !important;
  }

  .indicator-detail-definition__rows {
    margin-top: -13rpx;
    padding: 0 25rpx;
    transform: translateY(2px);
  }

  .indicator-detail-definition__row {
    display: flex;
    height: 75px;
    align-items: center;
    justify-content: space-between;
    gap: 20rpx;
    border-top: 1px solid #e1e6ed;
    color: #8a909a;
    font-family: 'Helvetica Neue', sans-serif;
    font-size: 19.5px;
    font-weight: 300;
    letter-spacing: 0;
    text-shadow: 0 0 0.2px currentColor;
  }

  .indicator-detail-definition__row:nth-child(n + 3) > text {
    transform: translateY(1px);
  }

  .indicator-detail-definition__row text:last-child {
    color: #1d2a42;
    text-align: right;
  }

  .indicator-detail-header__back:focus-visible,
  .indicator-detail-trend__range:focus-visible,
  .indicator-detail-interpretation__action:focus-visible {
    outline: 4rpx solid rgba(63, 128, 246, 0.7);
    outline-offset: 3rpx;
  }
</style>
