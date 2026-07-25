<template>
  <s-layout navbar="none" :tabbar="detailTabbar" :bgStyle="pageBackground">
    <region-detail-topbar title="部门详情" />
    <view class="region-page department-detail-page">
      <template v-if="department">
      <view class="department-cover region-detail-hero">
        <image class="department-cover__image" :src="departmentCover" mode="aspectFill" />
        <view class="department-cover__shade"></view>
        <view class="department-cover__copy">
          <view class="department-cover__heading">
            <text class="department-cover__title">{{ department?.name || '部门专题' }}</text>
            <text v-if="isDemoData" class="department-cover__demo">演示数据</text>
          </view>
          <view class="department-cover__subtitle">
            {{ department?.subtitle || department?.description || '部门运行专题分析' }}
          </view>
        </view>
      </view>

      <view v-if="errorMessage" class="department-detail-notice" @tap="loadDetail">
        <uni-icons type="info-filled" size="14" color="#a16a12" />
        <text>{{ errorMessage }}，当前展示演示数据</text>
        <text class="department-detail-notice__action">重试</text>
      </view>

      <uni-card
        class="department-panel key-indicator-panel"
        margin="0"
        padding="0"
        :is-shadow="false"
      >
        <view class="department-panel__heading region-section-heading">
          <view class="department-panel__title">
            <text>关键指标</text>
            <text class="department-panel__period">（{{ periodLabel }}）</text>
          </view>
          <view v-if="loading" class="department-panel__loading">更新中</view>
        </view>

        <view v-if="keyIndicators.length" class="key-indicator-grid">
          <view
            v-for="item in keyIndicators"
            :key="item.code || item.name"
            class="key-indicator"
            @tap="goIndicator(item)"
          >
            <view class="key-indicator__name">{{ item.name }}</view>
            <view class="key-indicator__value">
              <text>{{ displayValue(item.value) }}</text>
              <text v-if="hasValue(item.value)" class="key-indicator__unit">
                {{ item.unit || '' }}
              </text>
            </view>
            <view class="key-indicator__change" :class="changeClass(item)">
              {{ changeLabel(item) }}
            </view>
          </view>
        </view>
        <s-empty v-else icon="/static/data-empty.png" text="当前期暂无关键指标" paddingTop="58" />
      </uni-card>

      <uni-card class="department-panel trend-panel" margin="0" padding="0" :is-shadow="false">
        <view class="department-panel__heading region-section-heading trend-panel__heading">
          <view class="department-panel__title">趋势分析</view>
          <view class="trend-panel__selector">
            <text>{{ trendMetricName }}</text>
            <uni-icons type="down" size="11" color="#62758c" />
          </view>
        </view>
        <overview-trend-chart v-if="trendSeries.length" :series="trendSeries" />
        <s-empty v-else icon="/static/data-empty.png" text="当前期暂无趋势数据" paddingTop="58" />
      </uni-card>

      <uni-card
        class="department-panel reporting-quality"
        margin="0"
        padding="0"
        :is-shadow="false"
      >
        <view class="department-panel__heading region-section-heading">
          <view class="department-panel__title">报送质量</view>
        </view>
        <view class="reporting-quality__grid">
          <view v-for="item in reportingQuality" :key="item.key" class="reporting-quality__item">
            <view class="reporting-quality__label">{{ item.label }}</view>
            <view class="reporting-quality__value">{{ item.value }}%</view>
            <su-progress
              :percentage="item.value"
              :stroke-width="4"
              :no-data="true"
              bg-color="#1769e8"
              in-bg-color="#e8eef5"
            />
          </view>
        </view>
      </uni-card>

      <uni-card
        v-if="relatedIndicators.length"
        class="department-panel related-indicators"
        margin="0"
        padding="0"
        :is-shadow="false"
      >
        <view class="department-panel__heading region-section-heading">
          <view class="department-panel__title">关联指标</view>
          <view class="department-panel__period">{{ relatedIndicators.length }} 项</view>
        </view>
        <uni-list :border="false">
          <uni-list-item
            v-for="item in relatedIndicators"
            :key="item.code || item.name"
            :title="item.name"
            :right-text="`${displayValue(item.value)} ${item.unit || ''}`"
            show-arrow
            clickable
            @click="goIndicator(item)"
          />
        </uni-list>
      </uni-card>
      </template>
      <view v-else class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage || '当前部门暂无可展示详情'"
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
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import {
    clampPercentage,
    isAuthorizationError,
    unwrapMobileResponse,
  } from '@/region/shared/view-state';
  import OverviewTrendChart from '@/region/components/overview-trend-chart.vue';
  import RegionDetailTopbar from '@/region/components/region-detail-topbar.vue';
  import {
    createDemoDepartment,
    fallbackDepartmentCover,
    resolveDepartmentDetail,
  } from '@/region/shared/department-demo';

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f2f5f9' };
  const detailTabbar = '/pages/region/departments';
  const id = ref('demo-water');
  const queryPeriod = ref('');
  const department = ref(createDemoDepartment('demo-water', regionStore.periodValue));
  const loading = ref(false);
  const errorMessage = ref('');
  const isDemoData = ref(true);

  const periodValue = computed(() => queryPeriod.value || regionStore.periodValue);
  const periodLabel = computed(() => {
    const [year, month] = String(periodValue.value || '').split('-');
    return year && month ? `${year}年${Number(month)}月` : periodValue.value;
  });
  const departmentCover = computed(() => fallbackDepartmentCover(department.value, 0));
  const keyIndicators = computed(() => {
    if (Array.isArray(department.value?.keyIndicators)) {
      return department.value.keyIndicators.slice(0, 3);
    }
    if (Array.isArray(department.value?.indicators)) {
      return department.value.indicators.slice(0, 3);
    }
    return [];
  });
  const relatedIndicators = computed(() =>
    isDemoData.value || !Array.isArray(department.value?.indicators)
      ? []
      : department.value.indicators,
  );
  const trendSeries = computed(() => {
    if (Array.isArray(department.value?.trendSeries)) return department.value.trendSeries;
    if (!Array.isArray(department.value?.indicators)) return [];
    return department.value.indicators
      .filter((item) => Array.isArray(item?.trend) && item.trend.length)
      .slice(0, 3)
      .map((item) => ({
        code: item.code || item.name,
        name: item.name || '指标趋势',
        points: item.trend,
      }));
  });
  const trendMetricName = computed(
    () =>
      department.value?.trendMetricName ||
      keyIndicators.value.find((item) => Array.isArray(item?.trend))?.name ||
      keyIndicators.value[0]?.name ||
      '重点指标趋势',
  );
  const reportingQuality = computed(() => {
    const quality = department.value?.reportingQuality || {};
    const fallbackRate = clampPercentage(department.value?.completionRate);
    return [
      {
        key: 'dataTimeliness',
        label: '数据及时率',
        value: clampPercentage(quality.dataTimeliness ?? quality.timeliness ?? fallbackRate),
      },
      {
        key: 'dataCompleteness',
        label: '数据完整率',
        value: clampPercentage(quality.dataCompleteness ?? quality.completeness ?? fallbackRate),
      },
      {
        key: 'logicalPassRate',
        label: '逻辑准确率',
        value: clampPercentage(quality.logicalPassRate ?? quality.accuracy ?? fallbackRate),
      },
    ];
  });

  const clearProtectedData = () => {
    department.value = null;
    isDemoData.value = false;
    errorMessage.value = '请先登录后查看部门详情';
  };
  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    clearProtectedData();
    showAuthModal('accountLogin');
    return false;
  };
  const hasValue = (value) => value !== null && value !== undefined && String(value).trim() !== '';
  const displayValue = (value) => (hasValue(value) ? value : '暂无数据');
  const changeLabel = (item) => {
    if (item.changeLabel) return item.changeLabel;
    if (Number.isFinite(Number(item.yearOnYear))) {
      const value = Number(item.yearOnYear);
      return `同比 ${value > 0 ? '+' : ''}${value}%`;
    }
    return '同比 --';
  };
  const changeClass = (item) => {
    if (item.direction) return `is-${item.direction}`;
    const value = Number(item.yearOnYear);
    if (!Number.isFinite(value) || value === 0) return 'is-flat';
    return value > 0 ? 'is-up' : 'is-down';
  };

  const loadDetail = async () => {
    if (!ensureLogin() || !id.value || loading.value) return;
    if (id.value.startsWith('demo-')) {
      department.value = createDemoDepartment(id.value, periodValue.value);
      isDemoData.value = true;
      errorMessage.value = '';
      return;
    }
    loading.value = true;
    errorMessage.value = '';
    try {
      const payload = unwrapMobileResponse(
        await MobileApi.getDepartment(id.value, periodValue.value, { showError: false }),
      );
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      department.value = resolveDepartmentDetail(payload, id.value, periodValue.value);
      isDemoData.value = Boolean(department.value?.isDemo);
    } catch (error) {
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      if (isAuthorizationError(error)) {
        department.value = null;
        isDemoData.value = false;
        errorMessage.value = '当前账号暂无部门详情访问权限';
      } else {
        department.value = createDemoDepartment(id.value, periodValue.value);
        isDemoData.value = true;
        errorMessage.value = '实时部门数据暂不可用';
      }
    } finally {
      loading.value = false;
    }
  };

  const goIndicator = (item) => {
    if (!item?.code) return;
    sheep.$router.go('/pages/region/indicator-detail', {
      code: encodeURIComponent(item.code),
      periodValue: periodValue.value,
    });
  };

  onLoad((options) => {
    id.value = decodeURIComponent(options.id || 'demo-water');
    queryPeriod.value = options.periodValue || '';
    department.value = createDemoDepartment(id.value, periodValue.value);
    isDemoData.value = true;
  });
  onShow(loadDetail);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .department-detail-page {
    padding: 0 0 34rpx;
    background: #f2f5f9;
  }

  .department-cover {
    position: relative;
    height: 184rpx;
    min-height: 0;
    overflow: hidden;
    margin: 0 0 14rpx;
    border: 0;
    border-radius: 0;
    padding: 0;
    background: #163e68;
  }

  .department-cover::after {
    display: none;
  }

  .department-cover__image,
  .department-cover__shade {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .department-cover__shade {
    background: linear-gradient(
      90deg,
      rgba(6, 39, 75, 0.88) 0%,
      rgba(6, 43, 79, 0.48) 54%,
      rgba(6, 36, 69, 0.08) 100%
    );
  }

  .department-cover__copy {
    position: absolute;
    z-index: 1;
    left: 24rpx;
    bottom: 24rpx;
    color: #ffffff;
  }

  .department-cover__heading {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  .department-cover__title {
    font-size: 36rpx;
    font-weight: 750;
    letter-spacing: 2rpx;
  }

  .department-cover__demo {
    border: 1rpx solid rgba(255, 255, 255, 0.55);
    border-radius: 5rpx;
    padding: 4rpx 8rpx;
    background: rgba(11, 53, 95, 0.45);
    color: #eaf4ff;
    font-size: 18rpx;
  }

  .department-cover__subtitle {
    margin-top: 8rpx;
    color: #dbeaf9;
    font-size: 21rpx;
  }

  .department-detail-notice {
    display: flex;
    min-height: 48rpx;
    align-items: center;
    gap: 7rpx;
    margin: 0 18rpx 12rpx;
    border: 1rpx solid #efdcb8;
    border-radius: 7rpx;
    padding: 0 13rpx;
    background: #fffaf0;
    color: #8d641f;
    font-size: 19rpx;
  }

  .department-detail-notice__action {
    margin-left: auto;
    color: #1769e8;
  }

  .department-panel {
    display: block;
    overflow: hidden;
    margin: 0 18rpx 14rpx !important;
    border: 1rpx solid #dce5ef;
    border-radius: 9rpx;
    background: #ffffff;
  }

  .department-panel__heading {
    display: flex;
    min-height: 64rpx;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
    padding: 0 18rpx;
  }

  .department-panel__heading.region-section-heading {
    box-sizing: content-box;
    border-bottom: 0;
    background: transparent;
  }

  .department-panel__title {
    color: #173452;
    font-size: 26rpx;
    font-weight: 700;
  }

  .department-panel__period,
  .department-panel__loading {
    color: #76879a;
    font-size: 19rpx;
    font-weight: 400;
  }

  .key-indicator-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border-top: 1rpx solid #e6edf4;
  }

  .key-indicator {
    min-width: 0;
    padding: 16rpx 13rpx 18rpx;
    border-right: 1rpx solid #e6edf4;
  }

  .key-indicator:last-child {
    border-right: 0;
  }

  .key-indicator__name {
    overflow: hidden;
    color: #42566d;
    font-size: 19rpx;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .key-indicator__value {
    display: flex;
    align-items: baseline;
    gap: 4rpx;
    margin-top: 10rpx;
    color: #153f7e;
    font-size: 30rpx;
    font-weight: 750;
  }

  .key-indicator__unit {
    overflow: hidden;
    color: #65778b;
    font-size: 17rpx;
    font-weight: 400;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .key-indicator__change {
    margin-top: 7rpx;
    color: #697b90;
    font-size: 18rpx;
  }

  .key-indicator__change.is-up {
    color: #e14c4b;
  }

  .key-indicator__change.is-down {
    color: #158674;
  }

  .trend-panel__heading {
    align-items: flex-start;
    flex-direction: column;
    justify-content: center;
    gap: 8rpx;
    padding-top: 13rpx;
    padding-bottom: 10rpx;
  }

  .trend-panel__selector {
    display: flex;
    min-height: 42rpx;
    max-width: 360rpx;
    align-items: center;
    gap: 7rpx;
    border: 1rpx solid #ced9e5;
    border-radius: 6rpx;
    padding: 0 12rpx;
    background: #f8fafc;
    color: #536982;
    font-size: 19rpx;
  }

  .reporting-quality__grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border-top: 1rpx solid #e6edf4;
  }

  .reporting-quality__item {
    min-width: 0;
    padding: 15rpx 14rpx 17rpx;
    border-right: 1rpx solid #e6edf4;
  }

  .reporting-quality__item:last-child {
    border-right: 0;
  }

  .reporting-quality__label {
    overflow: hidden;
    color: #617287;
    font-size: 19rpx;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .reporting-quality__value {
    margin: 7rpx 0 10rpx;
    color: #1769e8;
    font-size: 29rpx;
    font-weight: 750;
    text-align: center;
  }

  .related-indicators {
    margin-bottom: 0 !important;
  }
</style>
