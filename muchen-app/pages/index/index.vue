<template>
  <s-layout
    title="区域智能问数"
    navbar="normal"
    tabbar="/pages/index/index"
    :bgStyle="pageBackground"
    onShareAppMessage
  >
    <view class="region-page overview-page">
      <view class="period-bar region-card region-section">
        <view>
          <view class="period-label">区域经济运行概览</view>
          <view class="region-muted">数据期次</view>
        </view>
        <picker mode="date" fields="month" :value="periodValue" @change="changePeriod">
          <view class="period-picker">
            {{ periodValue }}
            <uni-icons type="down" size="14" color="#1769e8" />
          </view>
        </picker>
      </view>

      <view v-if="loading" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载区域数据" paddingTop="180" />
      </view>
      <view v-else-if="errorMessage" class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage"
          showAction
          actionText="重新加载"
          paddingTop="180"
          @clickAction="loadOverview"
        />
      </view>
      <view v-else-if="dataState.kind === 'empty'" class="region-empty-wrap">
        <s-empty
          icon="/static/data-empty.png"
          :text="dataState.title"
          showAction
          :actionText="dataState.action"
          paddingTop="180"
          @clickAction="loadOverview"
        />
      </view>

      <template v-else>
        <s-block :styles="blockStyles">
          <s-title-block :data="sectionTitle('核心指标', '当前期汇总口径')" />
          <scroll-view class="headline-scroll" scroll-x :show-scrollbar="false">
            <view class="headline-row">
              <uni-card
                v-for="indicator in overview.headlineIndicators || []"
                :key="indicator.code"
                class="headline-card"
                margin="0"
                padding="14px"
                :is-shadow="false"
                @click="goIndicator(indicator.code)"
              >
                <view class="headline-name">{{ indicator.name }}</view>
                <view class="region-value headline-value">
                  {{ displayValue(indicator.value) }}
                  <text class="region-unit">{{ indicator.unit || '' }}</text>
                </view>
                <view class="headline-trend">
                  同比
                  <text :class="trendClass(indicator.yearOnYear)">
                    {{ formatChange(indicator.yearOnYear) }}
                  </text>
                </view>
              </uni-card>
            </view>
          </scroll-view>
        </s-block>

        <s-block :styles="blockStyles">
          <view
            class="assistant-card region-card"
            data-assistant-state="问数能力准备中"
            @tap="showAssistantNotice"
          >
            <view class="assistant-copy">
              <view class="assistant-kicker">
                <view class="status-dot"></view>
                数据洞察
              </view>
              <view class="assistant-summary">
                {{ overview.insight?.summary || '当前期暂无可用数据洞察。' }}
              </view>
              <view class="assistant-action">
                智能问数
                <uni-icons type="right" size="14" color="#1769e8" />
              </view>
            </view>
            <image
              class="assistant-image"
              src="/static/regional/digital-assistant.svg"
              mode="aspectFit"
            />
          </view>
        </s-block>

        <s-block v-if="noticeData" :styles="blockStyles">
          <s-title-block :data="sectionTitle('风险动态', '基于当前期真实数据')" />
          <view class="notice-card region-card">
            <s-notice-block :data="noticeData" />
          </view>
        </s-block>

        <s-block :styles="blockStyles">
          <s-title-block
            :data="sectionTitle('部门专题', '按填报完成率展示', '/pages/region/departments')"
          />
          <view v-if="topicGrid.list.length" class="topic-grid region-card">
            <s-menu-grid :data="topicGrid" :styles="gridStyles" />
          </view>
          <s-empty v-else icon="/static/data-empty.png" text="当前期暂无部门专题" paddingTop="60" />
        </s-block>

        <s-block :styles="blockStyles">
          <s-title-block :data="sectionTitle('填报质量', '部门任务提交情况')" />
          <uni-card margin="0" padding="16px" :is-shadow="false">
            <view class="quality-header">
              <view>
                <view class="region-value">
                  {{ qualityRate }}<text class="region-unit">%</text>
                </view>
                <view class="region-muted">任务完成率</view>
              </view>
              <view class="quality-count">
                {{ overview.reportingQuality?.submitted || 0 }}/{{
                  overview.reportingQuality?.total || 0
                }} 已提交
              </view>
            </view>
            <su-progress
              class="quality-progress"
              :percentage="qualityRate"
              :stroke-width="8"
              bg-color="#1aa698"
              in-bg-color="#e5edf4"
            />
            <view class="quality-meta">
              <text>逾期 {{ overview.reportingQuality?.overdue || 0 }}</text>
              <text>退回 {{ overview.reportingQuality?.returned || 0 }}</text>
            </view>
          </uni-card>
        </s-block>

        <s-block :styles="blockStyles">
          <s-title-block :data="sectionTitle('数据服务', '基于已汇总数据生成')" />
          <view class="service-grid region-card">
            <s-menu-grid :data="serviceGrid" :styles="gridStyles" />
          </view>
        </s-block>
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onPullDownRefresh, onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import {
    clampPercentage,
    createAssistantNotice,
    resolveDataState,
    unwrapMobileResponse,
  } from '@/region/shared/view-state';

  uni.hideTabBar({ fail: () => {} });

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const overview = ref({});
  const loading = ref(false);
  const errorMessage = ref('');
  const periodValue = computed(() => regionStore.periodValue);
  const pageBackground = { backgroundColor: '#f3f6fa' };
  const blockStyles = { marginBottom: 10 };
  const gridStyles = { bgType: 'color', bgColor: '#ffffff' };

  const dataState = computed(() => resolveDataState(overview.value));
  const qualityRate = computed(() => clampPercentage(overview.value.reportingQuality?.completionRate));

  const sectionTitle = (title, description, moreUrl = '') => ({
    title,
    description,
    titleColor: '#17385e',
    titleSize: 16,
    titleWeight: 600,
    descriptionColor: '#7b8998',
    descriptionSize: 11,
    descriptionWeight: 400,
    textAlign: 'left',
    marginLeft: 2,
    more: moreUrl ? { show: true, type: 'text', text: '查看全部', url: moreUrl } : { show: false },
  });

  const topicGrid = computed(() => ({
    column: 4,
    border: false,
    space: 0,
    list: (overview.value.topics || []).map((topic) => ({
      title: topic.name,
      subtitle: `${clampPercentage(topic.completionRate)}%`,
      titleColor: '#1d2c3e',
      subtitleColor: '#177b70',
      iconUrl: '/static/logo.png',
      url: `/pages/region/department-detail?id=${encodeURIComponent(topic.id)}&periodValue=${periodValue.value}`,
    })),
  }));

  const serviceGrid = computed(() => ({
    column: 2,
    border: false,
    space: 0,
    list: [
      {
        title: '数据简报',
        subtitle: '规则汇总',
        titleColor: '#1d2c3e',
        subtitleColor: '#6d7c8e',
        iconUrl: '/static/logo.png',
        url: `/pages/region/brief?periodValue=${periodValue.value}`,
      },
      {
        title: '风险预警',
        subtitle: `${overview.value.alerts?.length || 0} 条`,
        titleColor: '#1d2c3e',
        subtitleColor: '#6d7c8e',
        iconUrl: '/static/logo.png',
        url: '/pages/region/alerts',
      },
    ],
  }));

  const noticeData = computed(() => {
    const alert = overview.value.alerts?.[0];
    if (!alert) return null;
    return {
      iconUrl: '/static/logo.png',
      textColor: alert.severity === 'critical' ? '#b53731' : '#775c16',
      contents: [
        {
          text: alert.title,
          url: `/pages/region/alert-detail?id=${encodeURIComponent(alert.id)}&periodValue=${periodValue.value}`,
        },
      ],
    };
  });

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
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

  const trendClass = (value) => ({
    'trend-positive': Number(value) > 0,
    'trend-negative': Number(value) < 0,
  });

  const goIndicator = (code) => {
    if (!code) return;
    sheep.$router.go('/pages/region/indicator-detail', {
      code: encodeURIComponent(code),
      periodValue: periodValue.value,
    });
  };

  const showAssistantNotice = () => {
    const notice = createAssistantNotice();
    uni.showModal({ title: notice.title, content: notice.description, showCancel: false });
  };

  const loadOverview = async () => {
    if (!ensureLogin()) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      overview.value = unwrapMobileResponse(await MobileApi.getOverview(periodValue.value)) || {};
    } catch (error) {
      overview.value = {};
      errorMessage.value = error?.message || '区域数据加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  };

  const changePeriod = (event) => {
    regionStore.setPeriodValue(event.detail.value);
    loadOverview();
  };

  onShow(loadOverview);

  onPullDownRefresh(async () => {
    await loadOverview();
    uni.stopPullDownRefresh();
  });
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .overview-page {
    padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
  }

  .period-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx;
  }

  .period-label {
    margin-bottom: 6rpx;
    color: #17385e;
    font-size: 30rpx;
    font-weight: 700;
  }

  .period-picker {
    display: flex;
    align-items: center;
    gap: 8rpx;
    padding: 14rpx 18rpx;
    border: 1rpx solid #cbd9e8;
    border-radius: 10rpx;
    color: #1769e8;
    font-size: 25rpx;
  }

  .headline-scroll {
    width: 100%;
    white-space: nowrap;
  }

  .headline-row {
    display: inline-flex;
    gap: 16rpx;
    padding-bottom: 6rpx;
  }

  .headline-card {
    display: inline-block;
    width: 286rpx;
    box-sizing: border-box;
    white-space: normal;
  }

  .headline-name {
    min-height: 68rpx;
    color: #526276;
    font-size: 25rpx;
  }

  .headline-value {
    margin-top: 8rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .headline-trend {
    margin-top: 16rpx;
    color: #8591a0;
    font-size: 22rpx;
  }

  .trend-positive {
    color: #177b70;
  }

  .trend-negative {
    color: #b53731;
  }

  .assistant-card {
    display: flex;
    align-items: center;
    min-height: 176rpx;
    overflow: hidden;
    padding: 22rpx 18rpx 18rpx 26rpx;
    background: linear-gradient(135deg, #f7fbff 0%, #eaf4fb 100%);
  }

  .assistant-copy {
    flex: 1;
    min-width: 0;
  }

  .assistant-kicker {
    display: flex;
    align-items: center;
    gap: 10rpx;
    color: #17385e;
    font-size: 26rpx;
    font-weight: 700;
  }

  .status-dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background: #1aa698;
  }

  .assistant-summary {
    display: -webkit-box;
    margin-top: 12rpx;
    overflow: hidden;
    color: #526276;
    font-size: 23rpx;
    line-height: 1.55;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .assistant-action {
    display: flex;
    align-items: center;
    gap: 4rpx;
    margin-top: 14rpx;
    color: #1769e8;
    font-size: 23rpx;
    font-weight: 600;
  }

  .assistant-image {
    align-self: flex-end;
    width: 142rpx;
    height: 154rpx;
    margin-left: 14rpx;
  }

  .notice-card {
    overflow: hidden;
    padding: 8rpx 16rpx;
  }

  .topic-grid,
  .service-grid {
    overflow: hidden;
  }

  .quality-header,
  .quality-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .quality-count {
    color: #177b70;
    font-size: 24rpx;
    font-weight: 600;
  }

  .quality-progress {
    display: block;
    margin-top: 22rpx;
  }

  .quality-meta {
    margin-top: 18rpx;
    color: #6d7c8e;
    font-size: 23rpx;
  }
</style>
