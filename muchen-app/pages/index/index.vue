<template>
  <s-layout
    title="区域智能问数"
    navbar="none"
    tabbar="/pages/index/index"
    :bgStyle="pageBackground"
    onShareAppMessage
  >
    <view class="region-page overview-page">
      <view class="home-hero">
        <image
          class="hero-background"
          src="/static/regional/home-hero-city-background.png"
          mode="aspectFill"
        />
        <image
          class="hero-assistant-figure"
          src="/static/regional/home-hero-assistant.png"
          mode="aspectFit"
        />

        <view class="hero-toolbar">
          <view class="hero-brand">
            <image class="hero-logo" src="/static/logo.png" mode="aspectFit" />
            <text class="hero-brand-name">区域智能问数</text>
          </view>
          <view class="hero-controls">
            <view class="hero-city">
              <text>兰州市</text>
              <uni-icons type="down" size="10" color="#d8e8ff" />
            </view>
            <picker mode="date" fields="month" :value="periodValue" @change="changePeriod">
              <view class="hero-period">{{ periodLabel }}</view>
            </picker>
            <view class="hero-notification" @tap="goAlerts">
              <uni-icons type="notification" size="22" color="#ffffff" />
              <view v-if="overviewHighlights.alerts.length" class="hero-notification-dot"></view>
            </view>
          </view>
        </view>

        <view
          class="hero-assistant-panel"
          data-assistant-state="问数能力准备中"
          @tap="showAssistantNotice"
        >
          <view class="hero-assistant-title">智能研判助手</view>
          <view class="hero-assistant-description">查指标 · 看趋势 · 找风险</view>
          <view class="hero-assistant-action is-disabled">
            <uni-icons type="mic-filled" size="17" color="#c7d1df" />
            <text>开始问数</text>
          </view>
          <view class="hero-assistant-state">能力准备中，敬请期待</view>
        </view>

        <image
          class="hero-wave"
          src="/static/regional/home-hero-wave.png"
          mode="scaleToFill"
        />
      </view>

      <view class="overview-content">
        <view v-if="loading" class="overview-inline-state">
          <uni-load-more status="loading" :show-text="false" />
        </view>
        <view v-if="errorMessage" class="overview-error" @tap="loadOverview">
          <uni-icons type="info-filled" size="16" color="#b87813" />
          <text class="overview-error__text">{{ errorMessage }}</text>
          <text class="overview-error__action">重试</text>
        </view>

        <s-block :styles="blockStyles">
          <uni-card
            class="overview-card decision-card"
            margin="0"
            padding="0"
            :is-shadow="false"
            @click="goBrief"
          >
            <view class="card-heading">
              <view class="card-heading__title">
                <view class="decision-heading__icon">
                  <uni-icons type="bars" size="17" color="#ffffff" />
                </view>
                <text>今日研判</text>
              </view>
              <view class="card-heading__more">
                <text>查看详情</text>
                <uni-icons type="right" size="14" color="#65758a" />
              </view>
            </view>
            <view class="decision-body">
              <view class="decision-signal"></view>
              <view class="decision-copy">
                <view class="decision-summary">{{ overviewHighlights.insight }}</view>
                <view class="decision-source">{{ insightSource }}</view>
              </view>
            </view>
          </uni-card>
        </s-block>

        <s-block :styles="blockStyles">
          <uni-card class="overview-card pulse-card" margin="0" padding="0" :is-shadow="false">
            <view class="card-heading pulse-heading">
              <view>
                <view class="card-heading__title">经济运行脉搏</view>
                <view class="card-heading__description">主要指标（{{ periodLabel }}）</view>
              </view>
              <view class="card-heading__more" @tap="goIndicators">
                <text>查看趋势</text>
                <uni-icons type="right" size="14" color="#65758a" />
              </view>
            </view>
            <overview-trend-chart :series="overviewTrendSeries" />
            <view class="pulse-source">
              <text>指标说明：趋势按各指标首期值标准化</text>
              <text>数据来源：区域指标采集平台</text>
            </view>
          </uni-card>
        </s-block>

        <s-block :styles="blockStyles">
          <uni-card class="overview-card risk-card" margin="0" padding="0" :is-shadow="false">
            <view class="card-heading">
              <view class="card-heading__title">风险动态</view>
              <view class="card-heading__more" @tap="goAlerts">
                <text>查看全部</text>
                <uni-icons type="right" size="14" color="#65758a" />
              </view>
            </view>
            <view v-if="overviewHighlights.alerts.length" class="risk-list">
              <view
                v-for="alert in overviewHighlights.alerts"
                :key="alert.id"
                class="risk-row"
                @tap="goAlert(alert.id)"
              >
                <view class="risk-level" :class="`is-${alert.severity || 'info'}`">
                  <uni-icons
                    type="notification-filled"
                    size="17"
                    :color="severityColor(alert.severity)"
                  />
                </view>
                <text class="risk-time">{{ alertTime(alert) }}</text>
                <text class="risk-tag" :class="`is-${alert.severity || 'info'}`">
                  {{ severityLabel(alert.severity) }}
                </text>
                <text class="risk-title">{{ alert.title }}</text>
                <text class="risk-type">{{ alert.type || '指标预警' }}</text>
                <uni-icons type="right" size="15" color="#718095" />
              </view>
            </view>
            <view v-else class="risk-clear">
              <uni-icons type="checkbox-filled" size="20" color="#178778" />
              <view>
                <view class="risk-clear__title">当前无风险预警</view>
                <view class="risk-clear__hint">系统将持续监测指标阈值和填报质量</view>
              </view>
            </view>
          </uni-card>
        </s-block>

        <s-block :styles="blockStyles">
          <uni-card class="overview-card topic-card" margin="0" padding="0" :is-shadow="false">
            <view class="card-heading">
              <view class="card-heading__title">部门专题</view>
              <view class="card-heading__more" @tap="goDepartments">
                <text>更多专题</text>
                <uni-icons type="right" size="14" color="#65758a" />
              </view>
            </view>
            <view v-if="overviewHighlights.topics.length" class="topic-grid">
              <s-menu-grid :data="topicGrid" :styles="gridStyles" />
            </view>
            <s-empty
              v-else
              icon="/static/data-empty.png"
              text="当前期暂无部门专题"
              paddingTop="36"
            />
          </uni-card>
        </s-block>

        <s-block :styles="blockStyles">
          <view class="reporting-strip">
            <view class="reporting-strip__title">
              <uni-icons type="checkbox-filled" size="18" color="#1769e8" />
              <text>数据报送状态</text>
            </view>
            <view class="reporting-strip__divider"></view>
            <view class="reporting-strip__item">
              <text>本月任务完成率</text>
              <text class="reporting-strip__value">{{ qualityRate }}%</text>
            </view>
            <view class="reporting-strip__divider"></view>
            <view class="reporting-strip__item">
              <text>已报送</text>
              <text class="reporting-strip__value">
                {{ overview.reportingQuality?.submitted || 0 }}/{{
                  overview.reportingQuality?.total || 0
                }}
              </text>
            </view>
            <view class="reporting-strip__divider"></view>
            <view class="reporting-strip__period">{{ reportingDeadline }}</view>
          </view>
        </s-block>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onPullDownRefresh, onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import OverviewTrendChart from '@/region/components/overview-trend-chart.vue';
  import { getDepartmentIcon } from '@/region/shared/department-icons';
  import {
    createDemoOverview,
    createDemoTrendSeries,
    hasOverviewContent,
  } from '@/region/shared/overview-demo';
  import { createOverviewTrendSeries } from '@/region/shared/overview-trend';
  import {
    clampPercentage,
    createAssistantNotice,
    createOverviewHighlights,
    isAuthorizationError,
    unwrapMobileResponse,
  } from '@/region/shared/view-state';

  uni.hideTabBar({ fail: () => {} });

  const TOPIC_COVERS = Object.freeze([
    Object.freeze({ keywords: ['水利', '水务'], url: '/static/regional/topics/water.jpg' }),
    Object.freeze({
      keywords: ['招商', '投资促进'],
      url: '/static/regional/topics/investment.jpg',
    }),
    Object.freeze({ keywords: ['统计'], url: '/static/regional/topics/statistics.jpg' }),
    Object.freeze({
      keywords: ['发改', '发展改革'],
      url: '/static/regional/topics/development.jpg',
    }),
  ]);

  const TOPIC_DESCRIPTIONS = Object.freeze([
    Object.freeze({ keywords: ['水利', '水务'], text: '水情监测 · 工程运行' }),
    Object.freeze({ keywords: ['招商', '投资促进'], text: '项目签约 · 产业跟踪' }),
    Object.freeze({ keywords: ['统计'], text: '数据发布 · 统计分析' }),
    Object.freeze({ keywords: ['发改', '发展改革'], text: '项目管理 · 政策监测' }),
  ]);

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const overview = ref({});
  const overviewTrendSeries = ref([]);
  const loading = ref(false);
  const errorMessage = ref('');
  const periodValue = computed(() => regionStore.periodValue);
  const periodLabel = computed(() => {
    const [year, month] = String(periodValue.value || '').split('-');
    return year && month ? `${year}年${Number(month)}月` : periodValue.value;
  });
  const pageBackground = { backgroundColor: '#f4f7fb' };
  const blockStyles = { marginBottom: 8 };
  const gridStyles = { bgType: 'color', bgColor: '#ffffff' };

  const overviewHighlights = computed(() => createOverviewHighlights(overview.value));
  const qualityRate = computed(() =>
    clampPercentage(overview.value.reportingQuality?.completionRate),
  );
  const insightSource = computed(
    () =>
      overview.value.insight?.sourceLabel ||
      `数据来源：区域指标采集平台 · ${periodLabel.value}`,
  );
  const reportingDeadline = computed(
    () => overview.value.reportingQuality?.deadlineLabel || periodLabel.value,
  );

  const topicCover = (name = '') =>
    TOPIC_COVERS.find((cover) => cover.keywords.some((keyword) => name.includes(keyword)))?.url;

  const topicDescription = (topic) =>
    TOPIC_DESCRIPTIONS.find((item) =>
      item.keywords.some((keyword) => String(topic.name || '').includes(keyword)),
    )?.text || `报送完成率 ${clampPercentage(topic.completionRate)}%`;

  const topicGrid = computed(() => ({
    column: 2,
    border: false,
    space: 0,
    variant: 'topic-card',
    list: overviewHighlights.value.topics.map((topic) => ({
      title: topic.name,
      subtitle: topicDescription(topic),
      titleColor: '#102d4d',
      subtitleColor: '#49627c',
      iconUrl: getDepartmentIcon(topic.name),
      backgroundUrl: topicCover(topic.name),
      url: topic.isDemo
        ? '/pages/region/departments'
        : `/pages/region/department-detail?id=${encodeURIComponent(topic.id)}&periodValue=${
            periodValue.value
          }`,
    })),
  }));

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };

  const severityLabel = (severity) =>
    ({ critical: '较高风险', warning: '中等风险', info: '关注风险' }[severity] || '关注风险');

  const severityColor = (severity) =>
    ({ critical: '#e14942', warning: '#f39a22', info: '#1769e8' }[severity] || '#1769e8');

  const alertTime = (alert = {}) => {
    if (alert.time) return alert.time;
    const dateTime = String(alert.createdAt || alert.created_at || '');
    const match = dateTime.match(/(?:T|\s)(\d{2}:\d{2})/);
    return match?.[1] || '--:--';
  };

  const goIndicator = (code) => {
    if (!code) return;
    sheep.$router.go('/pages/region/indicator-detail', {
      code: encodeURIComponent(code),
      periodValue: periodValue.value,
    });
  };
  const goAlert = (id) => {
    if (!id) return;
    sheep.$router.go('/pages/region/alert-detail', {
      id: encodeURIComponent(id),
      periodValue: periodValue.value,
    });
  };
  const goAlerts = () => sheep.$router.go('/pages/region/alerts');
  const goIndicators = () => sheep.$router.go('/pages/region/indicators');
  const goDepartments = () => sheep.$router.go('/pages/region/departments');
  const goBrief = () => sheep.$router.go('/pages/region/brief', { periodValue: periodValue.value });

  const showAssistantNotice = () => {
    const notice = createAssistantNotice();
    uni.showModal({ title: notice.title, content: notice.description, showCancel: false });
  };

  const loadTrendSeries = async (headlineIndicators = []) => {
    const requests = headlineIndicators
      .slice(0, 3)
      .filter((indicator) => indicator?.code)
      .map((indicator) =>
        MobileApi.getIndicator(indicator.code, periodValue.value, { showError: false }),
      );
    const results = await Promise.allSettled(requests);
    const details = results
      .filter((result) => result.status === 'fulfilled')
      .map((result) => {
        try {
          return unwrapMobileResponse(result.value);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    overviewTrendSeries.value = createOverviewTrendSeries(details);
  };

  const loadOverview = async () => {
    if (!ensureLogin()) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      const overviewData =
        unwrapMobileResponse(await MobileApi.getOverview(periodValue.value)) || {};
      if (hasOverviewContent(overviewData)) {
        overview.value = overviewData;
        await loadTrendSeries(overviewData.headlineIndicators);
      } else {
        overview.value = createDemoOverview(periodValue.value);
        overviewTrendSeries.value = createDemoTrendSeries();
      }
    } catch (error) {
      if (isAuthorizationError(error)) {
        overview.value = {};
        overviewTrendSeries.value = [];
        errorMessage.value = error?.msg || '当前账号无权访问领导端';
      } else {
        overview.value = createDemoOverview(periodValue.value);
        overviewTrendSeries.value = createDemoTrendSeries();
        errorMessage.value = '';
      }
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
  @import '@/region/shared/home.scss';
</style>
