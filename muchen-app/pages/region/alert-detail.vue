<template>
  <s-layout navbar="none" :bgStyle="pageBackground">
    <region-detail-topbar title="预警详情" />
    <view class="region-page alert-detail-page">
      <view v-if="loading && !alert" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载预警详情" paddingTop="180" />
      </view>
      <template v-else-if="alert">
        <view v-if="isDemoData" class="alert-demo-notice">
          <uni-icons type="info-filled" size="14" color="#1769e8" />
          <text
            ><text class="alert-demo-notice__strong">演示数据</text> · {{ fallbackNotice }}</text
          >
        </view>

        <uni-card class="alert-summary-card" margin="0" padding="0" :is-shadow="false">
          <view class="region-detail-hero alert-summary">
            <view class="alert-summary__headline">
              <view class="alert-summary__tag" :class="`is-${alert.severity}`">
                {{ severityText(alert.severity) }}
              </view>
              <view class="alert-summary__title">{{ alert.title }}</view>
            </view>
            <view class="alert-summary__meta">
              <view class="alert-summary__meta-item">
                <text class="alert-summary__meta-label">预警时间</text>
                <text>{{ alert.reportedAt }}</text>
              </view>
              <view class="alert-summary__meta-item">
                <text class="alert-summary__meta-label">预警部门</text>
                <text>{{ alert.departmentName }}</text>
              </view>
              <view class="alert-summary__meta-item">
                <text class="alert-summary__meta-label">影响范围</text>
                <text>{{ alert.impactScope }}</text>
              </view>
            </view>
          </view>
        </uni-card>

        <uni-list :border="false" class="detail-sections">
          <uni-card class="detail-card description-card" margin="0" padding="0" :is-shadow="false">
            <view class="region-section-heading">
              <view class="region-section-heading__title">预警描述</view>
            </view>
            <view class="detail-card__body alert-description">{{ alert.description }}</view>
          </uni-card>

          <uni-card class="detail-card evidence-card" margin="0" padding="0" :is-shadow="false">
            <view class="region-section-heading">
              <view class="region-section-heading__title">关联指标</view>
            </view>
            <view class="alert-metrics">
              <view v-for="metric in alert.metrics" :key="metric.label" class="alert-metric">
                <view class="alert-metric__label">{{ metric.label }}</view>
                <view class="alert-metric__value" :class="`is-${metric.tone || 'primary'}`">
                  <text v-if="metric.tone === 'danger' || metric.tone === 'warning'">
                    {{ metric.tone === 'danger' ? '↑' : '—' }}
                  </text>
                  {{ metric.value }}
                </view>
              </view>
            </view>
          </uni-card>

          <uni-card class="detail-card trend-card" margin="0" padding="0" :is-shadow="false">
            <view class="region-section-heading">
              <view class="region-section-heading__title">关键证据</view>
            </view>
            <view class="trend-card__body">
              <view class="trend-card__unit">单位：{{ trendUnit }}</view>
              <view v-if="trendPoints.length" class="trend-chart">
                <view class="trend-chart__plot">
                  <view
                    v-for="line in 4"
                    :key="line"
                    class="trend-chart__grid-line"
                    :style="{ bottom: `${(line - 1) * 27}%` }"
                  />
                  <view
                    v-for="segment in trendSegments"
                    :key="segment.index"
                    class="trend-chart__segment"
                    :style="segment.style"
                  />
                  <view
                    v-for="point in trendPoints"
                    :key="point.index"
                    class="trend-chart__point"
                    :style="{ left: `${point.left}%`, bottom: `${point.bottom}%` }"
                  >
                    <text v-if="point.isLast" class="trend-chart__annotation">{{
                      point.value
                    }}</text>
                  </view>
                </view>
                <view class="trend-chart__labels">
                  <text v-for="point in trendPoints" :key="point.index">{{ point.label }}</text>
                </view>
              </view>
              <s-empty
                v-else
                icon="/static/data-empty.png"
                text="暂无可展示的趋势数据"
                paddingTop="32"
              />
            </view>
          </uni-card>

          <uni-card class="detail-card advice-card" margin="0" padding="0" :is-shadow="false">
            <view class="region-section-heading">
              <view class="region-section-heading__title">建议处置</view>
            </view>
            <view class="detail-card__body advice-card__body">
              <uni-icons type="flag-filled" size="17" color="#1769e8" />
              <text>{{ alert.advice }}</text>
            </view>
          </uni-card>
        </uni-list>
      </template>
      <view v-else class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage || '当前预警暂无可展示详情'"
          showAction
          actionText="重新加载"
          paddingTop="180"
          @clickAction="loadDetail"
        />
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad, onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import RegionDetailTopbar from '@/region/components/region-detail-topbar.vue';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { isAuthorizationError, unwrapMobileResponse } from '@/region/shared/view-state';
  import { createDemoAlertDetail, normalizeAlertDetail } from '@/region/shared/alert-demo';

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f4f7fb' };
  const id = ref('');
  const queryPeriod = ref('');
  const alert = ref(null);
  const loading = ref(false);
  const isDemoData = ref(false);
  const fallbackNotice = ref('');
  const errorMessage = ref('');
  const periodValue = computed(() => queryPeriod.value || regionStore.periodValue);

  const trendPoints = computed(() => {
    const values = alert.value?.trendValues || [];
    if (!values.length) return [];
    const maximum = Math.max(...values);
    const minimum = Math.min(...values);
    const range = maximum - minimum || 1;
    const step = values.length > 1 ? 100 / (values.length - 1) : 0;
    return values.map((value, index) => ({
      index,
      value,
      label: alert.value.monthLabels?.[index] || `${index + 1}月`,
      left: index * step,
      bottom: 12 + ((value - minimum) / range) * 68,
      isLast: index === values.length - 1,
    }));
  });
  const trendSegments = computed(() =>
    trendPoints.value.slice(0, -1).map((point, index) => {
      const next = trendPoints.value[index + 1];
      const deltaX = next.left - point.left;
      const deltaY = next.bottom - point.bottom;
      const scaledY = deltaY * 0.37;
      const width = Math.sqrt(deltaX ** 2 + scaledY ** 2);
      const angle = -Math.atan2(scaledY, deltaX) * (180 / Math.PI);
      return {
        index,
        style: {
          left: `${point.left}%`,
          bottom: `${point.bottom}%`,
          width: `${width}%`,
          transform: `rotate(${angle}deg)`,
        },
      };
    }),
  );
  const trendUnit = computed(() => {
    const match = String(alert.value?.indicatorName || '').match(/[（(]([^）)]+)[）)]/);
    return match?.[1] || '指数';
  });

  const clearProtectedData = () => {
    alert.value = null;
    isDemoData.value = false;
    fallbackNotice.value = '';
    errorMessage.value = '请先登录后查看预警详情';
  };
  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    clearProtectedData();
    showAuthModal('accountLogin');
    return false;
  };

  const severityText = (severity) =>
    ({ critical: '较高风险', warning: '中等风险', info: '提示' }[severity] || '提示');

  const useDemoDetail = (notice) => {
    alert.value = createDemoAlertDetail(id.value, periodValue.value);
    isDemoData.value = true;
    fallbackNotice.value = notice;
    errorMessage.value = '';
  };

  const loadDetail = async () => {
    if (!ensureLogin()) return;
    if (!id.value) {
      useDemoDetail('未指定预警，当前展示原型示例');
      return;
    }
    if (id.value.startsWith('demo-')) {
      useDemoDetail('当前展示原型示例');
      return;
    }
    loading.value = true;
    errorMessage.value = '';
    try {
      const data = unwrapMobileResponse(
        await MobileApi.getAlert(id.value, periodValue.value, { showError: false }),
      );
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      if (data && Object.keys(data).length) {
        alert.value = normalizeAlertDetail(data, periodValue.value);
        isDemoData.value = false;
        fallbackNotice.value = '';
      } else {
        alert.value = null;
        isDemoData.value = false;
        fallbackNotice.value = '';
        errorMessage.value = '该预警暂无可展示详情';
      }
    } catch (error) {
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      if (isAuthorizationError(error)) {
        alert.value = null;
        isDemoData.value = false;
        fallbackNotice.value = '';
        errorMessage.value = error?.msg || '当前账号无权访问领导端';
      } else {
        useDemoDetail('接口暂不可用，当前展示原型示例');
      }
    } finally {
      loading.value = false;
    }
  };

  onLoad((options) => {
    id.value = decodeURIComponent(options.id || '');
    queryPeriod.value = options.periodValue || '';
  });
  onShow(loadDetail);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .alert-detail-page {
    padding: 14rpx 18rpx 32rpx;
    background: #f4f7fb;
  }

  .alert-demo-notice {
    display: flex;
    align-items: center;
    gap: 9rpx;
    margin-bottom: 12rpx;
    padding: 12rpx 16rpx;
    border: 1rpx solid #cfe0f7;
    border-radius: 7rpx;
    background: #f1f7ff;
    color: #58728f;
    font-size: 20rpx;
  }

  .alert-demo-notice__strong {
    color: #1769e8;
    font-weight: 700;
  }

  .alert-summary-card {
    margin-bottom: 12rpx;
    border: 1rpx solid #e1e8f0;
    border-radius: 8rpx;
    background: #fff;
  }

  .alert-summary.region-detail-hero {
    margin: 0;
    padding: 20rpx 20rpx 17rpx;
    border: 0;
    border-radius: 0;
    background: #fff;
    color: #1d344d;
  }

  .alert-summary.region-detail-hero::after {
    display: none;
  }

  .alert-summary__headline {
    display: flex;
    align-items: flex-start;
    gap: 16rpx;
  }

  .alert-summary__tag {
    flex: none;
    padding: 5rpx 10rpx;
    border-radius: 4rpx;
    background: #edf4ff;
    color: #1769e8;
    font-size: 18rpx;
    font-weight: 650;
    line-height: 1.3;
  }

  .alert-summary__tag.is-warning {
    background: #fff2df;
    color: #e68100;
  }

  .alert-summary__tag.is-critical {
    background: #f04444;
    color: #fff;
  }

  .alert-summary__title {
    color: #1a334e;
    font-size: 26rpx;
    font-weight: 700;
    line-height: 1.45;
  }

  .alert-summary__meta {
    display: grid;
    grid-template-columns: 1.25fr 0.8fr 0.8fr;
    gap: 12rpx;
    margin-top: 16rpx;
  }

  .alert-summary__meta-item {
    min-width: 0;
    color: #28425d;
    font-size: 19rpx;
    line-height: 1.45;
  }

  .alert-summary__meta-item text {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .alert-summary__meta-label {
    margin-bottom: 4rpx;
    color: #75869a;
    font-size: 17rpx;
  }

  .detail-sections {
    background: transparent;
  }

  .detail-card {
    overflow: hidden;
    margin-bottom: 12rpx;
    border: 1rpx solid #e1e8f0;
    border-radius: 8rpx;
    background: #fff;
  }

  .region-section-heading {
    min-height: 62rpx;
    padding: 0 18rpx;
    border-bottom: 0;
    background: #fff;
  }

  .region-section-heading__title {
    font-size: 22rpx;
  }

  .region-section-heading__title::before {
    width: 4rpx;
    height: 22rpx;
    margin-right: 9rpx;
  }

  .detail-card__body {
    padding: 0 18rpx 18rpx;
  }

  .alert-description {
    color: #526980;
    font-size: 21rpx;
    line-height: 1.7;
  }

  .alert-metrics {
    display: grid;
    grid-template-columns: 1.35fr 0.8fr 0.8fr;
    margin: 0 18rpx 18rpx;
    overflow: hidden;
    border: 1rpx solid #e7edf4;
    border-radius: 7rpx;
    background: #f8fafd;
  }

  .alert-metric {
    min-width: 0;
    padding: 13rpx 14rpx;
  }

  .alert-metric + .alert-metric {
    border-left: 1rpx solid #e2e9f1;
  }

  .alert-metric__label {
    overflow: hidden;
    color: #6f8296;
    font-size: 17rpx;
    line-height: 1.35;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .alert-metric__value {
    margin-top: 8rpx;
    color: #1769e8;
    font-size: 27rpx;
    font-weight: 700;
    line-height: 1;
  }

  .alert-metric__value.is-danger {
    color: #ee3f45;
    font-size: 21rpx;
  }

  .alert-metric__value.is-warning {
    color: #f08a19;
    font-size: 21rpx;
  }

  .trend-card__body {
    padding: 0 18rpx 14rpx;
  }

  .trend-card__unit {
    color: #718398;
    font-size: 17rpx;
  }

  .trend-chart {
    margin-top: 10rpx;
  }

  .trend-chart__plot {
    position: relative;
    height: 210rpx;
    margin: 0 18rpx 0 14rpx;
    border-bottom: 1rpx solid #dfe8f1;
  }

  .trend-chart__grid-line {
    position: absolute;
    right: 0;
    left: 0;
    height: 1rpx;
    background: #edf1f6;
  }

  .trend-chart__segment {
    position: absolute;
    z-index: 2;
    height: 3rpx;
    border-radius: 3rpx;
    background: #1769e8;
    transform-origin: left center;
  }

  .trend-chart__point {
    position: absolute;
    z-index: 3;
    width: 9rpx;
    height: 9rpx;
    margin: 0 0 -4rpx -4rpx;
    border: 2rpx solid #fff;
    border-radius: 50%;
    background: #1769e8;
    box-shadow: 0 0 0 2rpx #1769e8;
  }

  .trend-chart__annotation {
    position: absolute;
    right: -2rpx;
    bottom: 14rpx;
    color: #1769e8;
    font-size: 19rpx;
    font-weight: 700;
    white-space: nowrap;
  }

  .trend-chart__labels {
    display: flex;
    justify-content: space-between;
    margin-top: 9rpx;
    color: #77899d;
    font-size: 17rpx;
  }

  .advice-card__body {
    display: flex;
    align-items: flex-start;
    gap: 10rpx;
    color: #526980;
    font-size: 20rpx;
    line-height: 1.65;
  }

  .advice-card__body > text {
    flex: 1;
    min-width: 0;
  }
</style>
