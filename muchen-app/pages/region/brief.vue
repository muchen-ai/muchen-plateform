<template>
  <s-layout title="数据简报" navbar="none" :bgStyle="pageBackground">
    <region-detail-topbar title="数据简报" :show-back="false" show-brand>
      <template #right>
        <view class="brief-topbar-actions">
          <view @tap="showPendingAction('导出')">
            <uni-icons type="download" size="13" color="#ffffff" />
            <text>导出</text>
          </view>
          <view @tap="showPendingAction('分享')">
            <uni-icons type="redo" size="13" color="#ffffff" />
            <text>分享</text>
          </view>
        </view>
      </template>
    </region-detail-topbar>
    <view class="region-page brief-page">
      <view v-if="loading" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在生成数据简报" paddingTop="180" />
      </view>

      <view v-else-if="errorMessage" class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage"
          showAction
          actionText="重新加载"
          paddingTop="180"
          @clickAction="loadBrief"
        />
      </view>

      <template v-else-if="brief">
        <view class="brief-header region-data-card">
          <view class="brief-header__status" :class="{ 'is-demo': brief.isDemo }">
            <uni-icons
              :type="brief.isDemo ? 'info-filled' : 'checkbox-filled'"
              size="13"
              :color="brief.isDemo ? '#a7630a' : '#167d6d'"
            />
            <text>{{ brief.isDemo ? '演示数据' : '实时汇总' }}</text>
          </view>
          <view class="brief-header__title">{{ brief.title }}</view>
          <view class="brief-header__period">{{ brief.periodLabel }}</view>
        </view>

        <view v-if="fallbackNotice" class="brief-fallback-notice">
          <uni-icons type="info-filled" size="15" color="#a7630a" />
          <text>{{ fallbackNotice }}</text>
        </view>

        <view class="brief-overview region-section">
          <view class="region-section-heading">
            <view class="region-section-heading__title">总体概况</view>
          </view>
          <uni-card margin="0" padding="14px" :is-shadow="false">
            <view class="brief-overview__text">{{ brief.summary }}</view>
          </uni-card>
        </view>

        <view class="brief-metrics region-section">
          <view class="region-section-heading">
            <view class="region-section-heading__title">主要指标完成情况</view>
            <view class="region-section-heading__meta">{{ brief.metrics.length }} 项</view>
          </view>
          <view class="brief-metric-grid">
            <uni-card
              v-for="(metric, index) in brief.metrics"
              :key="metric.code || metric.label"
              class="brief-metric-card"
              margin="0"
              padding="0"
              :is-shadow="false"
            >
              <view class="brief-metric-card__body">
                <view class="brief-metric-card__label">{{ metric.label }}</view>
                <view class="brief-metric-card__comparison">
                  {{ metric.comparisonLabel || '本期值' }}
                </view>
                <view class="brief-metric-card__value">
                  <text>{{ metricValue(metric) }}</text>
                  <text class="brief-metric-card__unit">{{ metric.unit }}</text>
                </view>
                <view class="brief-metric-card__spark" aria-hidden="true">
                  <view
                    v-for="step in 6"
                    :key="step"
                    class="brief-metric-card__spark-bar"
                    :style="{ height: `${sparkHeight(index, step)}rpx` }"
                  ></view>
                </view>
                <view v-if="changeText(metric.yearOnYear)" class="brief-metric-card__yoy">
                  {{ changeText(metric.yearOnYear) }}
                </view>
              </view>
            </uni-card>
          </view>
        </view>

        <view class="brief-trend region-section">
          <view class="region-section-heading">
            <view class="region-section-heading__title">指标趋势对比</view>
            <view class="brief-trend__selector">
              <text>工业增加值（%）</text>
              <uni-icons type="down" size="10" color="#667990" />
            </view>
          </view>
          <uni-card margin="0" padding="10px 4px 0" :is-shadow="false">
            <overview-trend-chart v-if="brief.trendSeries.length" :series="brief.trendSeries" />
            <s-empty
              v-else
              icon="/static/data-empty.png"
              text="当前简报暂无趋势数据"
              paddingTop="30"
            />
          </uni-card>
        </view>

        <view class="brief-source region-section">
          <uni-card margin="0" padding="0" :is-shadow="false">
            <uni-list :border="false">
              <uni-list-item
                title="数据来源"
                :right-text="sourceText"
                :show-extra-icon="true"
                :extra-icon="{ type: 'paperplane-filled', color: '#1769e8', size: 17 }"
              />
              <uni-list-item
                title="数据日期"
                :right-text="brief.updatedLabel"
                :show-extra-icon="true"
                :extra-icon="{ type: 'calendar-filled', color: '#1769e8', size: 17 }"
              />
            </uni-list>
          </uni-card>
        </view>
      </template>

      <s-empty
        v-else
        icon="/static/data-empty.png"
        text="当前期暂无可用数据简报"
        paddingTop="180"
      />
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad, onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import OverviewTrendChart from '@/region/components/overview-trend-chart.vue';
  import RegionDetailTopbar from '@/region/components/region-detail-topbar.vue';
  import {
    createBriefPresentation,
    createDemoBrief,
    hasBriefContent,
    isAuthorizationResponse,
  } from '@/region/shared/brief-demo';
  import { isAuthorizationError, unwrapMobileResponse } from '@/region/shared/view-state';

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f4f7fb' };
  const queryPeriod = ref('');
  const brief = ref(null);
  const loading = ref(false);
  const errorMessage = ref('');
  const fallbackNotice = ref('');
  const periodValue = computed(() => queryPeriod.value || regionStore.periodValue);
  const sourceText = computed(() =>
    String(brief.value?.sourceLabel || '').replace(/^数据来源[:：]\s*/, ''),
  );

  const clearProtectedData = () => {
    brief.value = null;
    fallbackNotice.value = '';
    errorMessage.value = '请先登录后查看数据简报';
  };
  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    clearProtectedData();
    showAuthModal('accountLogin');
    return false;
  };

  const metricValue = (metric = {}) =>
    metric.value === null || metric.value === undefined || metric.value === ''
      ? '暂无'
      : metric.value;

  const changeText = (value) => {
    const numericValue = Number(value);
    return Number.isFinite(numericValue)
      ? `同比 ${numericValue > 0 ? '+' : ''}${numericValue}%`
      : '';
  };

  const showPendingAction = (label) =>
    uni.showToast({
      title: `${label}功能暂未接入`,
      icon: 'none',
    });

  const sparkHeight = (cardIndex, step) => {
    const patterns = [
      [14, 22, 18, 31, 24, 34],
      [18, 28, 21, 33, 26, 36],
      [12, 19, 15, 27, 20, 30],
    ];
    return patterns[cardIndex % patterns.length][step - 1];
  };

  const loadBrief = async () => {
    if (!ensureLogin()) return;
    loading.value = true;
    errorMessage.value = '';
    fallbackNotice.value = '';

    try {
      const apiResponse = await MobileApi.getBrief(periodValue.value, { showError: false });
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      if (isAuthorizationResponse(apiResponse)) {
        brief.value = null;
        errorMessage.value = apiResponse?.msg || '登录状态已失效，请重新登录';
        showAuthModal('accountLogin');
        return;
      }
      const response = unwrapMobileResponse(apiResponse);
      if (hasBriefContent(response)) {
        brief.value = createBriefPresentation(response, periodValue.value);
      } else {
        brief.value = createDemoBrief(periodValue.value);
        fallbackNotice.value = '本期暂无可用汇总数据，当前展示演示数据';
      }
    } catch (error) {
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      if (isAuthorizationError(error)) {
        brief.value = null;
        errorMessage.value = '登录状态已失效，请重新登录';
        showAuthModal('accountLogin');
      } else {
        brief.value = createDemoBrief(periodValue.value);
        fallbackNotice.value = '接口暂不可用，当前展示演示数据';
      }
    } finally {
      loading.value = false;
    }
  };

  onLoad((options) => {
    queryPeriod.value = options.periodValue || '';
  });
  onShow(loadBrief);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .brief-page {
    padding-bottom: calc(30rpx + env(safe-area-inset-bottom));
  }

  .brief-topbar-actions {
    display: flex;
    align-items: center;
    gap: 8rpx;
  }

  .brief-topbar-actions > view {
    display: flex;
    min-height: 42rpx;
    align-items: center;
    gap: 4rpx;
    padding: 0 8rpx;
    border: 1rpx solid rgba(255, 255, 255, 0.32);
    border-radius: 6rpx;
    color: #fff;
    font-size: 16rpx;
  }

  .brief-header {
    position: relative;
    min-height: 150rpx;
    box-sizing: border-box;
    padding: 34rpx 28rpx 28rpx;
    border-color: #dce6f0;
    background: #fff;
    text-align: center;
  }

  .brief-header__status {
    position: absolute;
    top: 16rpx;
    right: 20rpx;
    display: flex;
    align-items: center;
    gap: 6rpx;
    padding: 5rpx 11rpx;
    border: 1rpx solid #b8dfd6;
    border-radius: 999rpx;
    background: #ecf8f4;
    color: #167d6d;
    font-size: 18rpx;
  }

  .brief-header__status.is-demo {
    border-color: #ecd4ad;
    background: #fff7e8;
    color: #a7630a;
  }

  .brief-header__title {
    color: #123b71;
    font-size: 34rpx;
    font-weight: 700;
    letter-spacing: 1rpx;
  }

  .brief-header__period {
    margin-top: 7rpx;
    color: #5b7089;
    font-size: 22rpx;
  }

  .brief-fallback-notice {
    display: flex;
    align-items: center;
    gap: 9rpx;
    margin: -2rpx 0 16rpx;
    padding: 12rpx 18rpx;
    border: 1rpx solid #f0d8b2;
    border-radius: 10rpx;
    background: #fff8eb;
    color: #875b1e;
    font-size: 21rpx;
  }

  .brief-overview__text {
    color: #445a73;
    font-size: 23rpx;
    line-height: 1.72;
  }

  .brief-metric-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10rpx;
  }

  .brief-metric-card {
    min-width: 0;
  }

  .brief-metric-card__body {
    min-height: 176rpx;
    box-sizing: border-box;
    padding: 16rpx 13rpx 12rpx;
  }

  .brief-metric-card__label {
    overflow: hidden;
    color: #314b68;
    font-size: 20rpx;
    font-weight: 600;
    line-height: 1.35;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .brief-metric-card__comparison {
    margin-top: 5rpx;
    color: #8795a5;
    font-size: 17rpx;
  }

  .brief-metric-card__value {
    display: flex;
    align-items: baseline;
    gap: 4rpx;
    margin-top: 9rpx;
    color: #075fe2;
    font-size: 32rpx;
    font-weight: 700;
  }

  .brief-metric-card__unit {
    font-size: 17rpx;
    font-weight: 500;
  }

  .brief-metric-card__spark {
    display: flex;
    height: 38rpx;
    align-items: flex-end;
    gap: 6rpx;
    margin-top: 10rpx;
    border-bottom: 1rpx solid #d8e5f4;
  }

  .brief-metric-card__spark-bar {
    width: 8rpx;
    flex: 1;
    border-radius: 4rpx 4rpx 0 0;
    background: linear-gradient(180deg, #1269e9 0%, #8cbcff 100%);
  }

  .brief-metric-card__yoy {
    margin-top: 6rpx;
    color: #5e748d;
    font-size: 16rpx;
  }

  .brief-trend__selector {
    display: flex;
    max-width: 230rpx;
    align-items: center;
    gap: 6rpx;
    padding: 6rpx 10rpx;
    border: 1rpx solid #d9e4f0;
    border-radius: 7rpx;
    background: #f7faff;
    color: #526a84;
    font-size: 18rpx;
  }

  .brief-source {
    margin-bottom: 0;
  }

  :deep(.brief-metric-card .uni-card) {
    height: 100%;
    border-color: #dae5f1;
    border-radius: 10rpx;
  }

  :deep(.brief-overview .uni-card),
  :deep(.brief-trend .uni-card),
  :deep(.brief-source .uni-card) {
    overflow: hidden;
    border-color: #dce6f0;
    border-radius: 10rpx;
  }

  :deep(.brief-source .uni-list-item__container) {
    min-height: 74rpx;
    padding-top: 15rpx;
    padding-bottom: 15rpx;
  }
</style>
