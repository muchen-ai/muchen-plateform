<template>
  <view class="regional-page overview-page">
    <view class="hero">
      <view class="hero-top">
        <view class="brand"><view class="brand-mark">R</view><text>区域智能问数</text></view>
        <picker :range="periods" :value="periodIndex" @change="changePeriod"><view class="period-picker">{{ period }}⌄</view></picker>
      </view>
      <view class="hero-copy"><text>区域经济运行概览</text><text>以已填报数据为依据</text></view>
    </view>

    <view class="regional-content content-overlap">
      <view v-if="loading" class="regional-card loading-state">正在汇总当前期数据…</view>
      <view v-else-if="error" class="regional-card error-state"><text>{{ error }}</text><button class="retry" @tap="loadOverview">重新加载</button></view>
      <template v-else>
        <view v-if="dataState.kind !== 'ready'" class="regional-card empty-state"><text>{{ dataState.title }}</text><button class="retry" @tap="loadOverview">{{ dataState.action }}</button></view>

        <scroll-view v-if="overview" class="kpi-scroll" scroll-x show-scrollbar="false">
          <view class="kpi-row">
            <view v-for="item in overview.headlineIndicators" :key="item.code" class="kpi-card">
              <text class="kpi-name">{{ item.name }}</text>
              <view><text class="kpi-value">{{ item.value || '—' }}</text><text class="kpi-unit">{{ item.unit }}</text></view>
              <text class="kpi-change" :class="{ negative: (item.yearOnYear || 0) < 0 }">同比 {{ item.yearOnYear === null ? '—' : `${item.yearOnYear}%` }}</text>
            </view>
          </view>
        </scroll-view>

        <view class="assistant-card regional-card" @tap="openAssistant">
          <view class="assistant-copy">
            <text class="eyebrow">数据洞察</text>
            <text class="assistant-title">{{ overview?.insight?.title || '数据洞察' }}</text>
            <text class="assistant-summary">{{ overview?.insight?.summary || '正在等待当前期汇总数据。' }}</text>
            <view class="assistant-action">查看问数入口 <text>›</text></view>
          </view>
          <view class="assistant-stage"><view class="halo"/><image src="/static/regional/digital-assistant.svg" mode="heightFix" /></view>
        </view>

        <view class="section-title"><text>部门专题</text><text @tap="go('/pages/region/departments')">全部专题 ›</text></view>
        <view class="topic-grid">
          <view v-for="topic in topics" :key="topic.id" class="topic-card" @tap="go(`/pages/region/department-detail?id=${topic.id}&periodValue=${period}`)">
            <text>{{ topic.name }}</text><text>填报完成率 {{ topic.completionRate }}%</text><view class="topic-bar"><view :style="{ width: `${topic.completionRate}%` }" /></view>
          </view>
        </view>

        <view class="section-title"><text>动态与预警</text><text @tap="go('/pages/region/alerts')">查看全部 ›</text></view>
        <view class="regional-card signal-list">
          <view v-for="alert in alerts" :key="alert.id" class="signal-item" @tap="go(`/pages/region/alert-detail?id=${alert.id}&periodValue=${period}`)">
            <view class="severity" :class="alert.severity" /><view><text>{{ alert.title }}</text><text>{{ alert.description }}</text></view><text>›</text>
          </view>
          <view v-if="!alerts.length" class="signal-empty">当前期暂无需关注事项</view>
        </view>

        <view class="section-title"><text>数据简报</text><text @tap="go(`/pages/region/brief?periodValue=${period}`)">查看简报 ›</text></view>
        <view class="regional-card brief-entry" @tap="go(`/pages/region/brief?periodValue=${period}`)"><text>{{ period }} 宏观经济数据简报</text><text>核心指标、填报质量与风险摘要</text></view>
      </template>
    </view>
    <regional-tabbar active="overview" />
  </view>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onPullDownRefresh, onShow } from '@dcloudio/uni-app';
  import RegionalTabbar from '@/region/components/RegionalTabbar.vue';
  import { regionalApi } from '@/region/api/client';
  import { regionalSession } from '@/region/shared/session';
  import { resolveDataState } from '@/region/shared/view-state';

  const now = new Date();
  const periods = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
  const period = ref(periods[0]);
  const periodIndex = computed(() => periods.indexOf(period.value));
  const overview = ref(null);
  const loading = ref(false);
  const error = ref('');
  const dataState = computed(() => resolveDataState(overview.value));
  const topics = computed(() => overview.value?.topics?.slice(0, 4) || []);
  const alerts = computed(() => overview.value?.alerts?.slice(0, 3) || []);

  const go = (url) => uni.navigateTo({ url });
  const openAssistant = () => uni.reLaunch({ url: '/pages/region/assistant' });
  const changePeriod = ({ detail }) => { period.value = periods[Number(detail.value)]; loadOverview(); };
  async function loadOverview() {
    loading.value = true; error.value = '';
    try { overview.value = await regionalApi.getOverview(period.value); }
    catch (cause) { error.value = cause?.message || '数据服务暂不可用'; }
    finally { loading.value = false; uni.stopPullDownRefresh(); }
  }
  onShow(() => {
    if (!regionalSession.ensureLeadershipAccess()) return;
    if (!overview.value) loadOverview();
  });
  onPullDownRefresh(loadOverview);
</script>

<style lang="scss" scoped>
.hero { height: 350rpx; padding: calc(32rpx + env(safe-area-inset-top)) 28rpx 0; box-sizing: border-box; color: #fff; background: radial-gradient(circle at 80% 15%, #347ce5, transparent 28%), linear-gradient(145deg, #071c3d, #103c7e); }
.hero-top { display: flex; align-items: center; justify-content: space-between; }.brand { display: flex; align-items: center; gap: 12rpx; font-size: 34rpx; font-weight: 700; }.brand-mark { display: grid; width: 44rpx; height: 44rpx; place-items: center; border: 2rpx solid #78b8ff; border-radius: 14rpx; color: #93dcff; font-size: 24rpx; }.period-picker { padding: 12rpx 16rpx; border: 1rpx solid rgba(174,214,255,.45); border-radius: 12rpx; background: rgba(255,255,255,.08); font-size: 24rpx; }.hero-copy { display: flex; margin-top: 46rpx; flex-direction: column; gap: 12rpx; }.hero-copy text:first-child { font-size: 42rpx; font-weight: 700; }.hero-copy text:last-child { color: #b9d7fb; font-size: 25rpx; }.content-overlap { margin-top: -82rpx; }.kpi-scroll { width: 100%; white-space: nowrap; }.kpi-row { display: flex; gap: 16rpx; }.kpi-card { display: flex; width: 278rpx; min-height: 154rpx; padding: 22rpx; box-sizing: border-box; border: 1rpx solid rgba(207,225,247,.85); border-radius: 20rpx; background: rgba(255,255,255,.96); box-shadow: 0 8rpx 22rpx rgba(5,32,75,.16); flex-direction: column; gap: 10rpx; white-space: normal; }.kpi-name { overflow: hidden; color: #647892; font-size: 23rpx; text-overflow: ellipsis; white-space: nowrap; }.kpi-value { color: #132b50; font-size: 38rpx; font-weight: 700; }.kpi-unit, .kpi-change { margin-left: 8rpx; color: #6b7b94; font-size: 21rpx; }.kpi-change { margin-left: 0; color: #16865c; }.negative { color: #d24a4a; }.assistant-card { position: relative; display: flex; min-height: 236rpx; margin-top: 28rpx; overflow: hidden; padding: 26rpx 0 20rpx 28rpx; background: linear-gradient(115deg, #092b61, #1669cd); color: #fff; }.assistant-copy { position: relative; z-index: 2; display: flex; width: 60%; flex-direction: column; gap: 10rpx; }.eyebrow { color: #9dd8ff; font-size: 22rpx; }.assistant-title { font-size: 34rpx; font-weight: 700; }.assistant-summary { display: -webkit-box; overflow: hidden; color: #d7ebff; font-size: 22rpx; line-height: 1.55; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }.assistant-action { width: fit-content; margin-top: 4rpx; padding: 9rpx 14rpx; border: 1rpx solid rgba(255,255,255,.45); border-radius: 999rpx; color: #fff; font-size: 22rpx; }.assistant-stage { position: absolute; right: -10rpx; bottom: -20rpx; width: 48%; height: 260rpx; }.assistant-stage image { position: absolute; right: 8rpx; bottom: 0; height: 250rpx; }.halo { position: absolute; top: 12rpx; left: 18rpx; width: 168rpx; height: 168rpx; border: 2rpx solid rgba(139,223,255,.55); border-radius: 50%; box-shadow: 0 0 32rpx rgba(108,210,255,.65); }.topic-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16rpx; }.topic-card { display: flex; min-height: 150rpx; padding: 22rpx; border-radius: 20rpx; background: linear-gradient(145deg,#fff,#eaf4ff); box-shadow: 0 6rpx 18rpx rgba(22,65,115,.07); flex-direction: column; gap: 10rpx; }.topic-card text:first-child { color: #1a3761; font-size: 30rpx; font-weight: 700; }.topic-card text:nth-child(2) { color: #6c819d; font-size: 22rpx; }.topic-bar { height: 6rpx; margin-top: auto; overflow: hidden; border-radius: 99rpx; background: #dfeaf7; }.topic-bar view { height: 100%; border-radius: inherit; background: #2577ed; }.signal-list { padding: 0 24rpx; }.signal-item { display: flex; align-items: center; min-height: 104rpx; border-bottom: 1rpx solid #edf1f6; gap: 16rpx; }.signal-item view:nth-child(2) { display: flex; flex: 1; flex-direction: column; gap: 7rpx; }.signal-item view:nth-child(2) text:first-child { color: #1a3154; font-size: 27rpx; font-weight: 600; }.signal-item view:nth-child(2) text:last-child { overflow: hidden; color: #73849b; font-size: 21rpx; text-overflow: ellipsis; white-space: nowrap; }.severity { width: 12rpx; height: 12rpx; border-radius: 50%; }.severity.critical { background: #e45252; }.severity.warning { background: #eaa61c; }.severity.info { background: #2775e8; }.signal-empty { padding: 48rpx 0; text-align: center; color: #778aa3; font-size: 25rpx; }.brief-entry { display: flex; padding: 28rpx; background: linear-gradient(125deg,#ffffff,#e8f2ff); flex-direction: column; gap: 10rpx; }.brief-entry text:first-child { color: #17345e; font-size: 29rpx; font-weight: 700; }.brief-entry text:last-child { color: #71839a; font-size: 23rpx; }.retry { width: 170rpx; margin-top: 22rpx; border-radius: 12rpx; background: #1769e8; color: #fff; font-size: 24rpx; }
</style>
