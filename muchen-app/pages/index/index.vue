<template>
  <s-layout
    title="区域智能问数"
    navbar="none"
    :tabbar="''"
    :bgStyle="{ backgroundColor: '#f5f8fc' }"
    onShareAppMessage
  >
    <view
      class="home-page"
      :data-city="fixture.displayCity"
      :data-last-action="lastAction"
    >
      <image
        class="home-prototype-canvas"
        src="/static/region/home-prototype-01-porcelain-cerulean.png"
        mode="scaleToFill"
      />

      <view class="home-prototype-outline" role="main" aria-label="区域智能问数首页">
        <view
          v-for="section in semanticSections"
          :key="section.title"
          class="home-prototype-outline__section"
          :aria-label="section.description"
        >
          <text role="heading" :aria-level="section.level">{{ section.title }}</text>
          <text>{{ section.description }}</text>
        </view>
      </view>

      <view class="home-prototype-hit-layer" aria-label="首页功能入口">
        <view
          v-for="entry in entries"
          :key="entry.action"
          class="home-prototype-hit"
          :class="`is-${entry.action}`"
          :style="hitStyle(entry.action)"
          role="button"
          tabindex="0"
          :aria-label="entry.title"
          :data-key-action="entry.action"
          @tap="openEntry(entry)"
          @keydown.enter.stop.prevent="openEntry(entry)"
          @keydown.space.stop.prevent="openEntry(entry)"
        ></view>
      </view>

    </view>
    <region-tabbar v-if="!isPrototypeVisual" active-path="/pages/index/index" />
  </s-layout>
</template>

<script setup>
  import { ref } from 'vue';
  import sheep from '@/sheep';
  import RegionTabbar from '@/region/components/region-tabbar.vue';
  import { createHomeFixture } from '@/region/mock/home';

  uni.hideTabBar({ fail: () => {} });

  const fixture = createHomeFixture();
  const lastAction = ref('');
  let isPrototypeVisual = false;
  // #ifdef H5
  isPrototypeVisual =
    new URLSearchParams(window.location.search).get('prototypeVisual') === '1';
  // #endif
  const semanticSections = Object.freeze([
    { title: '今日智报 / AI洞察', description: fixture.hero.title, level: 1 },
    { title: '专题数据', description: '聚焦重点领域的宏观经济指标', level: 2 },
    { title: '公告', description: fixture.announcement.title, level: 2 },
    { title: '新闻动态', description: fixture.news.featured.title, level: 2 },
    { title: '重点指标专区', description: '经济态势、工业发展、重大项目和生态环保', level: 2 },
    { title: '数据要素 × 治理效能', description: fixture.governance.note, level: 2 },
    { title: '特色服务', description: '填报进度、数据预警和任务催办', level: 2 },
  ]);
  const entries = Object.freeze([
    fixture.notification,
    fixture.hero.action,
    ...fixture.quickEntries,
    fixture.announcement,
    fixture.news.more,
    fixture.news.featured,
    ...fixture.news.secondary,
    fixture.focusCustomize,
    ...fixture.focusEntries,
    fixture.governance,
    fixture.reportingProgress,
    fixture.reportingRemind,
    fixture.alerts,
    fixture.alertDetails,
    ...fixture.bottomNavigation,
  ]);

  const hitAreas = Object.freeze({
    'home-notification': { top: '1%', right: '2%', width: '13%', height: '8%' },
    'hero-analysis': { top: '23%', left: '4%', width: '31%', height: '7%' },
    'quick-sector': { top: '30%', left: '3%', width: '22%', height: '10%' },
    'quick-department': { top: '30%', left: '26%', width: '22%', height: '10%' },
    'quick-reporting': { top: '30%', left: '50%', width: '22%', height: '10%' },
    'quick-alerts': { top: '30%', left: '74%', width: '22%', height: '10%' },
    'home-announcement': { top: '41%', left: '3%', width: '94%', height: '5%' },
    'news-more': { top: '46%', right: '3%', width: '15%', height: '4%' },
    'news-featured': { top: '49%', left: '4%', width: '92%', height: '12%' },
    'news-secondary-1': { top: '61%', left: '4%', width: '92%', height: '3%' },
    'news-secondary-2': { top: '64%', left: '4%', width: '92%', height: '2%' },
    'focus-customize': { top: '66%', right: '3%', width: '18%', height: '3%' },
    'focus-economy': { top: '69%', left: '5%', width: '22%', height: '5%' },
    'focus-industry': { top: '69%', left: '27%', width: '22%', height: '5%' },
    'focus-projects': { top: '69%', left: '50%', width: '22%', height: '5%' },
    'focus-environment': { top: '69%', left: '73%', width: '22%', height: '5%' },
    'focus-agriculture': { top: '74%', left: '5%', width: '22%', height: '5%' },
    'focus-livelihood': { top: '74%', left: '27%', width: '22%', height: '5%' },
    'focus-government': { top: '74%', left: '50%', width: '22%', height: '5%' },
    'focus-all': { top: '74%', left: '73%', width: '22%', height: '5%' },
    'governance-banner': { top: '80%', left: '3%', width: '94%', height: '6%' },
    'service-reporting-progress': { top: '86%', left: '4%', width: '42%', height: '10%' },
    'service-reporting-remind': { top: '93%', left: '25%', width: '20%', height: '3%' },
    'service-alerts': { top: '86%', left: '54%', width: '42%', height: '6%' },
    'service-alert-details': { top: '93%', left: '54%', width: '42%', height: '3%' },
    'tab-home': { bottom: '0', left: '20%', width: '13%', height: '7%' },
    'tab-ai': { bottom: '0', left: '43%', width: '13%', height: '7%' },
    'tab-profile': { bottom: '0', left: '68%', width: '13%', height: '7%' },
  });

  const hitStyle = (action) => {
    const hitArea = hitAreas[action];
    if (!hitArea) throw new Error(`Missing home hit area: ${action}`);
    return hitArea;
  };
  const openEntry = (entry) => {
    lastAction.value = entry.action;
    if (entry.action === 'tab-home') return;
    sheep.$router.go(entry.url, entry.query || {});
  };
</script>

<style lang="scss" scoped>
  @import '@/region/shared/home.scss';
</style>
