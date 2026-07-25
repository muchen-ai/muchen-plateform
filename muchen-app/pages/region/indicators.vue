<template>
  <s-layout title="指标" navbar="none" tabbar="/pages/region/indicators" :bgStyle="pageBackground">
    <region-topbar
      :period-value="regionStore.periodValue"
      @period-change="changePeriod"
      @notice="goAlerts"
    />

    <view class="region-page indicators-page">
      <view class="indicator-summary region-section">
        <view class="indicator-summary__header">
          <view>
            <view class="indicator-summary__eyebrow">宏观指标台账</view>
            <view class="indicator-summary__title">{{ periodLabel }} 宏观指标</view>
          </view>
          <view class="indicator-summary__deadline">
            <text>数据截至</text>
            <text>{{ periodDeadline }}</text>
          </view>
        </view>

        <view class="indicator-summary__status-strip">
          <view class="indicator-summary__status-total">
            <text class="indicator-summary__status-value">{{ summary.total }}</text>
            <text>指标总数</text>
          </view>
          <view class="indicator-summary__status-item">
            <text class="indicator-summary__status-value">{{ summary.available }}</text>
            <text>已采集</text>
          </view>
          <view
            class="indicator-summary__status-item"
            :class="{ 'is-missing': summary.missing > 0 }"
          >
            <text class="indicator-summary__status-value">{{ summary.missing }}</text>
            <text>待补齐</text>
          </view>
        </view>

        <view class="indicator-summary__completion">
          <text class="indicator-summary__completion-title">采集完整率</text>
          <view class="indicator-summary__completion-copy">
            <text class="indicator-summary__completion-count"
              >{{ summary.available }}/{{ summary.total }}</text
            >
            <text class="indicator-summary__completion-value">{{ summary.completionRate }}%</text>
          </view>
        </view>
        <su-progress
          class="indicator-summary__progress"
          :percentage="summary.completionRate"
          :stroke-width="5"
          :no-data="true"
          bg-color="#1769e8"
          in-bg-color="#e5edf8"
        />
      </view>

      <view class="indicator-toolbar region-section">
        <su-tabs
          :list="tabs"
          :current="currentTab"
          :scrollable="false"
          line-color="#1769e8"
          @change="changeTab"
        />
        <view class="indicator-search">
          <uni-easyinput
            v-model="keyword"
            prefix-icon="search"
            placeholder="搜索指标名称、编码或部门"
            confirm-type="search"
            @confirm="loadIndicators"
          />
        </view>
      </view>

      <view v-if="loading && !records.length" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载指标" paddingTop="150" />
      </view>
      <view v-else-if="errorMessage" class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage"
          showAction
          actionText="重新加载"
          paddingTop="150"
          @clickAction="loadIndicators"
        />
      </view>
      <s-empty
        v-else-if="!visibleRecords.length"
        icon="/static/data-empty.png"
        text="当前筛选条件下暂无指标"
        paddingTop="150"
      />
      <view v-else class="indicator-ledger">
        <view class="indicator-ledger__heading">
          <view>
            <view class="indicator-ledger__title">指标台账</view>
            <view class="indicator-ledger__caption">
              <text v-if="isDemoData">当前展示演示数据</text>
              <text v-else>数据已同步至当前期次</text>
            </view>
          </view>
          <text class="indicator-ledger__count">{{ visibleRecords.length }} 项</text>
        </view>

        <uni-list :border="false">
          <uni-card
            v-for="item in visibleRecords"
            :key="item.code"
            class="indicator-row"
            margin="0"
            padding="0"
            :is-shadow="false"
            @click="goDetail(item)"
          >
            <view class="indicator-row__content">
              <view class="indicator-row__icon">
                <uni-icons type="bars" size="17" color="#1769e8" />
              </view>
              <view class="indicator-row__main">
                <view class="indicator-row__name">{{ item.name }}</view>
                <view class="indicator-row__code">{{ item.code }}</view>
                <view class="indicator-row__metric">
                  <text
                    class="indicator-row__value"
                    :class="{ 'is-missing': !hasValue(item.value) }"
                  >
                    {{ displayValue(item.value) }}
                  </text>
                  <text v-if="hasValue(item.value)" class="indicator-row__unit">{{
                    item.unit || ''
                  }}</text>
                </view>
                <view class="indicator-row__changes">
                  <text>同比</text>
                  <text :class="changeClass(item.yearOnYear)">
                    {{ formatChange(item.yearOnYear) }}
                  </text>
                  <text>环比</text>
                  <text :class="changeClass(item.monthOnMonth)">
                    {{ formatChange(item.monthOnMonth) }}
                  </text>
                </view>
              </view>
              <view class="indicator-row__aside">
                <view
                  class="indicator-row__status"
                  :class="{ 'is-missing': !hasValue(item.value) }"
                >
                  {{ hasValue(item.value) ? '已采集' : '待补齐' }}
                </view>
                <view class="indicator-row__sparkline">
                  <indicator-sparkline
                    :code="item.code"
                    :points="trendValues(item)"
                    :muted="!hasValue(item.value)"
                  />
                </view>
              </view>
            </view>
          </uni-card>
        </uni-list>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import IndicatorSparkline from '@/region/components/indicator-sparkline.vue';
  import RegionTopbar from '@/region/components/region-topbar.vue';
  import {
    filterIndicatorRecords,
    isAuthorizationError,
    unwrapMobileResponse,
  } from '@/region/shared/view-state';
  import { createDemoIndicators, createIndicatorSummary } from '@/region/shared/indicator-demo';

  uni.hideTabBar({ fail: () => {} });

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f4f7fb' };
  const tabs = [
    { name: '全部', value: 'all' },
    { name: '有数据', value: 'available' },
    { name: '待补齐', value: 'missing' },
  ];
  const currentTab = ref(0);
  const keyword = ref('');
  const records = ref([]);
  const loading = ref(false);
  const errorMessage = ref('');
  const isDemoData = ref(false);

  const visibleRecords = computed(() =>
    filterIndicatorRecords(records.value, {
      status: tabs[currentTab.value]?.value || 'all',
      keyword: keyword.value,
    }),
  );
  const summary = computed(() => createIndicatorSummary(records.value));
  const periodLabel = computed(() => {
    const [year, month] = String(regionStore.periodValue || '').split('-');
    return year && month ? `${year}年${Number(month)}月` : regionStore.periodValue;
  });
  const periodDeadline = computed(() => {
    const [year, month] = String(regionStore.periodValue || '')
      .split('-')
      .map(Number);
    if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return '--';
    const lastDay = new Date(year, month, 0).getDate();
    return `${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  });

  const clearProtectedData = () => {
    records.value = [];
    isDemoData.value = false;
    errorMessage.value = '请先登录后查看指标数据';
  };
  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    clearProtectedData();
    showAuthModal('accountLogin');
    return false;
  };

  const displayValue = (value) =>
    value === null || value === undefined || String(value).trim() === '' ? '暂无数据' : value;
  const hasValue = (value) => value !== null && value !== undefined && String(value).trim() !== '';
  const formatChange = (value) => {
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) return '--';
    return `${numericValue > 0 ? '+' : ''}${numericValue}%`;
  };
  const changeClass = (value) => ({
    'is-up': Number(value) > 0,
    'is-down': Number(value) < 0,
  });
  const trendValues = (item) =>
    Array.isArray(item?.trend)
      ? item.trend
          .map((point) => (typeof point === 'object' ? Number(point.value) : Number(point)))
          .filter(Number.isFinite)
      : [];

  const changeTab = (item) => {
    currentTab.value = Number(item?.index ?? item) || 0;
  };
  const changePeriod = (periodValue) => {
    regionStore.setPeriodValue(periodValue);
    loadIndicators();
  };

  const loadIndicators = async () => {
    if (!ensureLogin()) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      const data = unwrapMobileResponse(
        await MobileApi.getIndicators(
          {
            periodValue: regionStore.periodValue,
            current: 1,
            size: 100,
          },
          { showError: false },
        ),
      );
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      const responseRecords = Array.isArray(data?.records) ? data.records : [];
      records.value = responseRecords.length ? responseRecords : createDemoIndicators();
      isDemoData.value = !responseRecords.length;
    } catch (error) {
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      if (isAuthorizationError(error)) {
        records.value = [];
        isDemoData.value = false;
        errorMessage.value = error?.msg || '当前账号无权访问领导端';
      } else {
        records.value = createDemoIndicators();
        isDemoData.value = true;
      }
    } finally {
      loading.value = false;
    }
  };

  const goDetail = (item) => {
    sheep.$router.go('/pages/region/indicator-detail', {
      code: encodeURIComponent(item.code),
      periodValue: regionStore.periodValue,
    });
  };
  const goAlerts = () => sheep.$router.go('/pages/region/alerts');

  onShow(loadIndicators);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';
  @import '@/region/shared/indicators.scss';
</style>
