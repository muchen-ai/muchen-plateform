<template>
  <s-layout title="指标详情" navbar="none" :bgStyle="pageBackground">
    <region-detail-topbar title="指标详情" />
    <view class="region-page indicator-detail-page">
      <view v-if="loading && !indicator" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载指标详情" paddingTop="150" />
      </view>
      <view v-else-if="errorMessage" class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage"
          showAction
          actionText="重新加载"
          paddingTop="150"
          @clickAction="loadDetail"
        />
      </view>
      <template v-else-if="indicator">
        <view v-if="isDemoData" class="indicator-detail-demo">当前展示演示数据</view>

        <uni-card
          class="indicator-detail-summary region-section"
          margin="0"
          padding="0"
          :is-shadow="false"
        >
          <view class="indicator-detail-summary__head">
            <view>
              <view class="indicator-detail-summary__name">{{ indicator.name }}</view>
              <view class="indicator-detail-summary__code"
                >指标编码 {{ indicator.code }} · {{ indicator.reportingType || '月报' }}</view
              >
            </view>
            <view class="indicator-detail-summary__status">已采集</view>
          </view>
          <view class="indicator-detail-summary__metric">
            <text class="indicator-detail-summary__value">{{ displayValue(indicator.value) }}</text>
            <text class="indicator-detail-summary__unit">{{ indicator.unit || '' }}</text>
          </view>
          <view class="indicator-detail-summary__changes">
            <view>
              <text>同比</text>
              <text :class="changeClass(indicator.yearOnYear)">{{
                formatChange(indicator.yearOnYear)
              }}</text>
            </view>
            <view>
              <text>环比</text>
              <text :class="changeClass(indicator.monthOnMonth)">{{
                formatChange(indicator.monthOnMonth)
              }}</text>
            </view>
          </view>
          <view class="indicator-detail-summary__completeness">
            <view>
              <text>报送完整度</text>
              <text>100%</text>
            </view>
            <su-progress
              :percentage="100"
              :stroke-width="6"
              :no-data="true"
              bg-color="#1769e8"
              in-bg-color="#e5edf8"
            />
          </view>
        </uni-card>

        <view class="indicator-detail-tabs region-section">
          <su-tabs
            :list="detailTabs"
            :current="currentTab"
            :scrollable="false"
            line-color="#1769e8"
            @change="changeTab"
          />
        </view>

        <view
          v-show="currentTab === 0"
          class="indicator-detail-chart region-data-card region-section"
        >
          <view class="region-section-heading">
            <view class="region-section-heading__title">趋势变化</view>
            <view class="region-section-heading__meta">近 6 期</view>
          </view>
          <overview-trend-chart :series="trendSeries" />
        </view>

        <view
          v-show="currentTab === 1"
          class="indicator-detail-history region-data-card region-section"
        >
          <view class="region-section-heading">
            <view class="region-section-heading__title">历史数据</view>
            <view class="region-section-heading__meta">{{ historyRows.length }} 期</view>
          </view>
          <view class="indicator-detail-history__table">
            <view class="indicator-detail-history__row is-head">
              <text>期次</text>
              <text>数值</text>
              <text>来源</text>
            </view>
            <uni-list :border="false">
              <view
                v-for="item in historyRows"
                :key="item.periodValue"
                class="indicator-detail-history__row"
              >
                <text>{{ item.periodValue }}</text>
                <text>{{ displayValue(item.value) }} {{ indicator.unit || '' }}</text>
                <text>{{ item.source || indicator.sourceDepartment || '统计局' }}</text>
              </view>
            </uni-list>
          </view>
        </view>

        <view
          v-show="currentTab === 2"
          class="indicator-detail-facts region-data-card region-section"
        >
          <view class="region-section-heading">
            <view class="region-section-heading__title">指标说明</view>
            <view class="region-section-heading__meta">口径可追溯</view>
          </view>
          <view class="indicator-detail-facts__grid">
            <view>
              <text>数据来源</text>
              <text>{{
                indicator.sourceDepartment || indicator.department?.name || '统计局'
              }}</text>
            </view>
            <view>
              <text>报送周期</text>
              <text>{{ indicator.reportingType || '月报' }}</text>
            </view>
            <view>
              <text>最新期次</text>
              <text>{{ indicator.latestPeriod || periodValue }}</text>
            </view>
            <view>
              <text>数据平台</text>
              <text>{{ indicator.sourceSystem || '区域指标采集平台' }}</text>
            </view>
          </view>
        </view>

        <view class="indicator-detail-facts region-data-card">
          <view class="region-section-heading">
            <view class="region-section-heading__title">数据档案</view>
            <view class="region-section-heading__meta">当前期</view>
          </view>
          <view class="indicator-detail-facts__grid">
            <view>
              <text>数据来源</text>
              <text>{{
                indicator.sourceDepartment || indicator.department?.name || '统计局'
              }}</text>
            </view>
            <view>
              <text>报送周期</text>
              <text>{{ indicator.reportingType || '月报' }}</text>
            </view>
            <view>
              <text>最新期次</text>
              <text>{{ indicator.latestPeriod || periodValue }}</text>
            </view>
            <view>
              <text>采集状态</text>
              <text>已采集</text>
            </view>
          </view>
        </view>
      </template>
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
    createDemoIndicatorDetail,
    createIndicatorTrendSeries,
  } from '@/region/shared/indicator-demo';
  import { isAuthorizationError, unwrapMobileResponse } from '@/region/shared/view-state';

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f4f7fb' };
  const code = ref('');
  const queryPeriod = ref('');
  const indicator = ref(null);
  const loading = ref(false);
  const errorMessage = ref('');
  const isDemoData = ref(false);
  const currentTab = ref(0);
  const detailTabs = [{ name: '趋势图' }, { name: '表格' }, { name: '说明' }];
  const periodValue = computed(() => queryPeriod.value || regionStore.periodValue);
  const historyRows = computed(() => {
    const history = indicator.value?.history || indicator.value?.trend || [];
    return history.map((item, index) =>
      typeof item === 'object'
        ? item
        : {
            periodValue: `第${index + 1}期`,
            value: item,
            source: indicator.value?.sourceDepartment,
          },
    );
  });
  const trendSeries = computed(() => {
    if (Array.isArray(indicator.value?.trendSeries) && indicator.value.trendSeries.length) {
      return indicator.value.trendSeries.map((series) => ({
        ...series,
        points: Array.isArray(series.points) ? series.points.map((point) => ({ ...point })) : [],
      }));
    }
    return createIndicatorTrendSeries(historyRows.value, { isDemo: isDemoData.value });
  });

  const clearProtectedData = () => {
    indicator.value = null;
    isDemoData.value = false;
    errorMessage.value = '请先登录后查看指标详情';
  };
  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    clearProtectedData();
    showAuthModal('accountLogin');
    return false;
  };
  const displayValue = (value) =>
    value === null || value === undefined || String(value).trim() === '' ? '暂无数据' : value;
  const formatChange = (value) => {
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) return '--';
    return `${numericValue > 0 ? '+' : ''}${numericValue}%`;
  };
  const changeClass = (value) => ({
    'is-up': Number(value) > 0,
    'is-down': Number(value) < 0,
  });
  const changeTab = (item) => {
    currentTab.value = Number(item?.index ?? item) || 0;
  };

  const loadDetail = async () => {
    if (!ensureLogin() || !code.value) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      const data = unwrapMobileResponse(
        await MobileApi.getIndicator(code.value, periodValue.value, { showError: false }),
      );
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      indicator.value = data || createDemoIndicatorDetail(code.value);
      isDemoData.value = !data;
    } catch (error) {
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      if (isAuthorizationError(error)) {
        indicator.value = null;
        isDemoData.value = false;
        errorMessage.value = error?.msg || '当前账号无权访问领导端';
      } else {
        indicator.value = createDemoIndicatorDetail(code.value);
        isDemoData.value = true;
      }
    } finally {
      loading.value = false;
    }
  };

  onLoad((options) => {
    code.value = decodeURIComponent(options.code || 'GDP');
    queryPeriod.value = options.periodValue || '';
  });
  onShow(loadDetail);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .indicator-detail-page {
    padding-top: 14rpx;
  }

  .indicator-detail-demo {
    display: inline-flex;
    margin-bottom: 10rpx;
    padding: 5rpx 10rpx;
    border-radius: 7rpx;
    background: #fff6e6;
    color: #9b670e;
    font-size: 17rpx;
  }

  .indicator-detail-summary {
    overflow: hidden;
    border: 1rpx solid #dde6ef;
    border-radius: 14rpx;
    background: #fff;
  }

  .indicator-detail-summary :deep(.uni-card__content) {
    padding: 21rpx 22rpx !important;
  }

  .indicator-detail-summary__head,
  .indicator-detail-summary__metric,
  .indicator-detail-summary__changes {
    display: flex;
    align-items: center;
  }

  .indicator-detail-summary__head {
    justify-content: space-between;
    gap: 20rpx;
  }

  .indicator-detail-summary__name {
    color: #18334f;
    font-size: 27rpx;
    font-weight: 760;
  }

  .indicator-detail-summary__code {
    margin-top: 4rpx;
    color: #8292a3;
    font-size: 17rpx;
  }

  .indicator-detail-summary__status {
    flex: none;
    padding: 6rpx 11rpx;
    border-radius: 7rpx;
    background: #eaf8f4;
    color: #168577;
    font-size: 17rpx;
  }

  .indicator-detail-summary__metric {
    margin-top: 20rpx;
    align-items: baseline;
  }

  .indicator-detail-summary__value {
    color: #0b4e99;
    font-size: 47rpx;
    font-weight: 800;
  }

  .indicator-detail-summary__unit {
    margin-left: 8rpx;
    color: #65788e;
    font-size: 20rpx;
  }

  .indicator-detail-summary__changes {
    gap: 34rpx;
    margin-top: 14rpx;
  }

  .indicator-detail-summary__changes view {
    display: flex;
    gap: 8rpx;
    color: #798a9d;
    font-size: 19rpx;
  }

  .indicator-detail-summary__changes .is-up {
    color: #c34d47;
  }

  .indicator-detail-summary__changes .is-down {
    color: #178778;
  }

  .indicator-detail-summary__completeness {
    margin-top: 18rpx;
  }

  .indicator-detail-summary__completeness > view {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8rpx;
    color: #718296;
    font-size: 18rpx;
  }

  .indicator-detail-summary__completeness > view text:last-child {
    color: #36516c;
    font-weight: 650;
  }

  .indicator-detail-tabs {
    overflow: hidden;
    border: 1rpx solid #dfe7f0;
    border-radius: 12rpx;
    background: #fff;
  }

  .indicator-detail-chart {
    padding-bottom: 12rpx;
  }

  .indicator-detail-history__table {
    padding: 0 18rpx 12rpx;
  }

  .indicator-detail-history__row {
    display: grid;
    grid-template-columns: 0.9fr 1.1fr 1fr;
    min-height: 58rpx;
    align-items: center;
    border-bottom: 1rpx solid #e7edf3;
    color: #42566d;
    font-size: 19rpx;
  }

  .indicator-detail-history__row text:nth-child(2),
  .indicator-detail-history__row text:nth-child(3) {
    text-align: right;
  }

  .indicator-detail-history__row.is-head {
    color: #718296;
    font-weight: 650;
  }

  .indicator-detail-facts__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 16rpx 18rpx 18rpx;
    gap: 1rpx;
    background: #e5ebf1;
  }

  .indicator-detail-facts__grid view {
    display: flex;
    min-height: 72rpx;
    flex-direction: column;
    justify-content: center;
    gap: 6rpx;
    padding: 0 14rpx;
    background: #fff;
  }

  .indicator-detail-facts__grid text:first-child {
    color: #8594a5;
    font-size: 17rpx;
  }

  .indicator-detail-facts__grid text:last-child {
    color: #243b55;
    font-size: 20rpx;
    font-weight: 600;
  }
</style>
