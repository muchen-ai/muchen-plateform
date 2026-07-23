<template>
  <s-layout
    title="指标"
    navbar="normal"
    tabbar="/pages/region/indicators"
    :bgStyle="pageBackground"
  >
    <view class="region-page indicators-page">
      <view class="indicator-summary region-section">
        <view class="indicator-summary__header">
          <view>
            <view class="indicator-summary__eyebrow">区域指标库</view>
            <view class="indicator-summary__title">{{ periodLabel }} 宏观指标</view>
          </view>
          <picker
            mode="date"
            fields="month"
            :value="regionStore.periodValue"
            @change="changePeriod"
          >
            <view class="indicator-summary__period">
              <text>{{ regionStore.periodValue }}</text>
              <uni-icons type="calendar" size="13" color="#dceeff" />
            </view>
          </picker>
        </view>
        <view class="indicator-summary__status-strip">
          <view class="indicator-summary__status-total">
            <text class="indicator-summary__status-value">{{ summary.total }}</text>
            <text>项指标</text>
          </view>
          <view class="indicator-summary__status-item">
            <text>已采集</text>
            <text class="indicator-summary__status-value">{{ summary.available }}</text>
          </view>
          <view
            class="indicator-summary__status-item"
            :class="{ 'is-missing': summary.missing > 0 }"
          >
            <text>待补齐</text>
            <text class="indicator-summary__status-value">{{ summary.missing }}</text>
          </view>
        </view>
        <view class="indicator-summary__completion">
          <text class="indicator-summary__completion-title">采集完整率</text>
          <view class="indicator-summary__completion-copy">
            <text class="indicator-summary__completion-value">{{ summary.completionRate }}%</text>
            <text class="indicator-summary__completion-count"
              >{{ summary.available }} / {{ summary.total }}</text
            >
          </view>
        </view>
        <su-progress
          class="indicator-summary__progress"
          :percentage="summary.completionRate"
          :stroke-width="6"
          :no-data="true"
          bg-color="#58d4bd"
          in-bg-color="rgba(255,255,255,0.14)"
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
        <s-empty icon="/static/data-empty.png" text="正在加载指标" paddingTop="180" />
      </view>
      <view v-else-if="errorMessage" class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage"
          showAction
          actionText="重新加载"
          paddingTop="180"
          @clickAction="loadIndicators"
        />
      </view>
      <s-empty
        v-else-if="!visibleRecords.length"
        icon="/static/data-empty.png"
        text="当前筛选条件下暂无指标"
        paddingTop="180"
      />
      <view v-else class="indicator-list">
        <view v-if="isDemoData" class="indicator-demo-badge">当前展示演示数据</view>
        <view class="indicator-list__heading">
          <view class="indicator-list__title">指标台账</view>
          <view class="indicator-list__meta">筛选结果 {{ visibleRecords.length }} 项</view>
        </view>
        <uni-list :border="false">
          <uni-card
            v-for="item in visibleRecords"
            :key="item.code"
            class="indicator-card"
            margin="0"
            padding="0"
            :is-shadow="false"
            @click="goDetail(item)"
          >
            <view class="indicator-card__head">
              <view class="indicator-card__identity">
                <view class="indicator-card__icon">
                  <uni-icons type="bars" size="19" color="#1769e8" />
                </view>
                <view class="indicator-card__copy">
                  <view class="indicator-card__name">{{ item.name }}</view>
                  <view class="indicator-card__code">{{ item.code }}</view>
                </view>
              </view>
              <view
                class="indicator-card__status"
                :class="{ 'is-missing': !hasValue(item.value) }"
              >
                {{ hasValue(item.value) ? '已采集' : '待补齐' }}
              </view>
            </view>
            <view class="indicator-card__value" :class="{ 'is-missing': !hasValue(item.value) }">
              {{ displayValue(item.value)
              }}<text v-if="hasValue(item.value)" class="indicator-card__unit">{{
                item.unit || ''
              }}</text>
            </view>
            <view class="indicator-card__meta">
              <view class="indicator-card__meta-item">
                <uni-icons type="staff" size="14" color="#7a8ca0" />
                <text class="indicator-card__meta-text">{{
                  item.departmentName || '未分配部门'
                }}</text>
              </view>
              <view class="indicator-card__meta-item">
                <uni-icons type="compose" size="14" color="#7a8ca0" />
                <text>{{ dataTypeText(item.dataType) }}</text>
              </view>
            </view>
            <view class="indicator-card__progress">
              <view class="indicator-card__progress-head">
                <text>部门填报完整度</text>
                <text class="indicator-card__progress-value"
                  >{{ item.filledCount || 0 }}/{{ item.totalCount || 0 }}</text
                >
              </view>
              <su-progress
                :percentage="completionRate(item)"
                :stroke-width="6"
                :no-data="true"
                bg-color="#1769e8"
                in-bg-color="#e7eef6"
              />
            </view>
            <view class="indicator-card__action">
              <text>查看趋势与填报情况</text>
              <uni-icons type="right" size="14" color="#1769e8" />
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
  import {
    clampPercentage,
    filterIndicatorRecords,
    isAuthorizationError,
    unwrapMobileResponse,
  } from '@/region/shared/view-state';
  import {
    createDemoIndicators,
    createIndicatorSummary,
  } from '@/region/shared/indicator-demo';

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

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };

  const displayValue = (value) =>
    value === null || value === undefined || String(value).trim() === '' ? '暂无数据' : value;
  const hasValue = (value) => value !== null && value !== undefined && String(value).trim() !== '';
  const dataTypeText = (value) =>
    ({ number: '数值', text: '文本', percent: '百分比', percentage: '百分比' }[value] || '数值');
  const completionRate = (item) => {
    const total = Number(item?.totalCount || 0);
    if (!total) return hasValue(item?.value) ? 100 : 0;
    return clampPercentage((Number(item?.filledCount || 0) / total) * 100);
  };

  const changeTab = (item) => {
    currentTab.value = Number(item?.index ?? item) || 0;
  };
  const changePeriod = (event) => {
    regionStore.setPeriodValue(event.detail.value);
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
      const responseRecords = Array.isArray(data?.records) ? data.records : [];
      records.value = responseRecords.length ? responseRecords : createDemoIndicators();
      isDemoData.value = !responseRecords.length;
    } catch (error) {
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

  onShow(loadIndicators);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';
  @import '@/region/shared/indicators.scss';
</style>
