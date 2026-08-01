<template>
  <s-layout
    title="区域智能问数"
    navbar="none"
    :bgStyle="{ backgroundColor: '#f7f9ff' }"
    onShareAppMessage
  >
    <view class="home-page" :data-last-action="lastAction">
      <image
        class="home-prototype-canvas"
        src="/static/region/home-prototype-01.png"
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

      <view v-if="showFixedNavigation" class="home-prototype-tabbar" aria-label="底部导航">
        <view
          v-for="entry in fixture.bottomNavigation"
          :key="`fixed-${entry.action}`"
          class="home-prototype-tabbar__item"
          role="button"
          tabindex="0"
          :aria-label="entry.title"
          :data-fixed-key-action="entry.action"
          @tap="openEntry(entry)"
          @keydown.enter.stop.prevent="openEntry(entry)"
          @keydown.space.stop.prevent="openEntry(entry)"
        >
          <uni-icons :type="entry.icon" size="21" :color="entry.active ? '#1769e8' : '#7b8798'" />
          <text :class="{ 'is-active': entry.active }">{{ entry.title }}</text>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { ref } from 'vue';
  import sheep from '@/sheep';
  import { createHomeFixture } from '@/region/mock/home';

  uni.hideTabBar({ fail: () => {} });

  const fixture = createHomeFixture();
  const lastAction = ref('');
  const showFixedNavigation =
    typeof window === 'undefined' || !new URLSearchParams(window.location.search).has('prototypeVisual');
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
    'home-notification': { top: '1.5%', right: '2%', width: '13%', height: '8%' },
    'hero-analysis': { top: '14%', left: '3%', width: '30%', height: '6%' },
    'quick-sector': { top: '18%', left: '3%', width: '23%', height: '7%' },
    'quick-department': { top: '18%', left: '26%', width: '23%', height: '7%' },
    'quick-reporting': { top: '18%', left: '50%', width: '23%', height: '7%' },
    'quick-alerts': { top: '18%', left: '74%', width: '23%', height: '7%' },
    'home-announcement': { top: '25%', left: '3%', width: '94%', height: '4%' },
    'news-more': { top: '29%', right: '3%', width: '15%', height: '4%' },
    'news-featured': { top: '34%', left: '4%', width: '92%', height: '13%' },
    'news-secondary-1': { top: '47%', left: '4%', width: '92%', height: '3%' },
    'news-secondary-2': { top: '50%', left: '4%', width: '92%', height: '3%' },
    'focus-customize': { top: '55%', right: '3%', width: '18%', height: '4%' },
    'focus-economy': { top: '59%', left: '5%', width: '22%', height: '7%' },
    'focus-industry': { top: '59%', left: '27%', width: '22%', height: '7%' },
    'focus-projects': { top: '59%', left: '50%', width: '22%', height: '7%' },
    'focus-environment': { top: '59%', left: '73%', width: '22%', height: '7%' },
    'focus-agriculture': { top: '66%', left: '5%', width: '22%', height: '7%' },
    'focus-livelihood': { top: '66%', left: '27%', width: '22%', height: '7%' },
    'focus-government': { top: '66%', left: '50%', width: '22%', height: '7%' },
    'focus-all': { top: '66%', left: '73%', width: '22%', height: '7%' },
    'governance-banner': { top: '74%', left: '3%', width: '94%', height: '6%' },
    'service-reporting-progress': { top: '83%', left: '4%', width: '42%', height: '11%' },
    'service-reporting-remind': { top: '91%', left: '25%', width: '20%', height: '3%' },
    'service-alerts': { top: '83%', left: '54%', width: '42%', height: '6%' },
    'service-alert-details': { top: '91%', left: '54%', width: '42%', height: '3%' },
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
