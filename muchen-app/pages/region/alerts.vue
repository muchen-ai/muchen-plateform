<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#fafbff' }">
    <alert-overview-prototype-canvas
      v-if="isPrototypeCanvas"
      @back="goBack"
      @select-urgent="selectPrototypeUrgent"
      @open-first-alert="openPrototypeFirstAlert"
    />
    <urgent-alert-prototype-canvas
      v-else-if="isUrgentPrototypeCanvas"
      @back="goBack"
      @select-high="selectPrototypeHigh"
      @open-first-alert="openPrototypeFirstAlert"
    />
    <disposed-alert-prototype-canvas
      v-else-if="isDisposedPrototypeCanvas"
      @back="goBack"
      @select-tab="selectPrototypeDisposedTab"
      @open-alert="openPrototypeDisposedAlert"
    />
    <view v-else class="alert-overview-page" :class="`is-${fixture.scene}`">
      <view class="alert-overview-header">
        <view
          class="alert-overview-back"
          aria-label="返回"
          role="button"
          tabindex="0"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="54" color="#071b3f" />
        </view>
        <view class="alert-overview-title">
          <text class="alert-overview-title__main">数据预警</text>
          <text class="alert-overview-title__sub">AI历史异常分析与风险处置</text>
        </view>
        <view class="alert-overview-demo">演示数据</view>
      </view>

      <view class="alert-overview-content">
        <view class="alert-overview-summary">
          <view class="alert-overview-summary__item">
            <text class="alert-overview-summary__label">待处置预警</text>
            <text class="alert-overview-summary__value">{{ fixture.summary.pending }}</text>
            <text class="alert-overview-summary__meta">
              {{ fixture.summary.pendingMeta || '需重点关注' }}
            </text>
          </view>
          <view class="alert-overview-summary__item">
            <text class="alert-overview-summary__label">今日新增</text>
            <text class="alert-overview-summary__value">{{ fixture.summary.todayAdded }}</text>
            <text class="alert-overview-summary__meta">{{ fixture.summary.updatedAt }}更新</text>
          </view>
          <view class="alert-overview-summary__item">
            <text class="alert-overview-summary__label">本月已处置</text>
            <text class="alert-overview-summary__value">
              {{ fixture.summary.disposedThisMonth }}
            </text>
            <text class="alert-overview-summary__meta">
              平均{{ fixture.summary.averageDays }}
            </text>
          </view>
        </view>

        <view class="alert-overview-ai">
          <view class="alert-overview-ai__icon">
            <text class="cicon-android" aria-hidden="true" />
          </view>
          <view class="alert-overview-ai__copy">
            <text class="alert-overview-ai__title">AI风险研判</text>
            <text class="alert-overview-ai__text">{{ fixture.analysis }}</text>
          </view>
        </view>

        <view class="alert-overview-tabs">
          <view
            v-for="(tab, index) in fixture.tabs"
            :key="tab.level"
            class="alert-overview-tab"
            :class="{ 'is-active': currentTab === index }"
            :aria-label="`${tab.label} ${tab.count}`"
            role="button"
            tabindex="0"
            @tap="selectTab(index)"
            @keydown.enter.prevent="selectTab(index)"
            @keydown.space.prevent="selectTab(index)"
          >
            <text>{{ tab.label }} {{ tab.count }}</text>
          </view>
        </view>

        <view class="alert-overview-info">
          <uni-icons type="info" size="28" color="#286cea" />
          <text>全部预警含待处置、处理中及已闭环事项；待处置仅统计未闭环风险。</text>
        </view>

        <view v-if="filterSummary" class="alert-overview-filter-note" aria-live="polite">
          <uni-icons type="filter" size="30" color="#e14b48" />
          <text>{{ filterSummary }}</text>
        </view>

        <view class="alert-overview-list">
          <view
            v-for="alert in visibleAlerts"
            :key="alert.id"
            class="alert-overview-card"
            :class="`is-${alert.visualLevel || alert.level}`"
            :aria-label="`${alert.action}${alert.title}`"
            role="button"
            tabindex="0"
            @tap="openAlert(alert)"
            @keydown.enter.prevent="openAlert(alert)"
            @keydown.space.prevent="openAlert(alert)"
          >
            <view class="alert-overview-card__stripe" aria-hidden="true" />
            <view class="alert-overview-card__top">
              <text class="alert-overview-card__tag">{{ alert.label }}</text>
              <text class="alert-overview-card__status">{{ alert.status }}</text>
            </view>
            <text class="alert-overview-card__title">{{ alert.title }}</text>
            <view class="alert-overview-card__value-row">
              <text class="alert-overview-card__value">{{ alert.value }}</text>
              <text class="alert-overview-card__delta">{{ alert.delta }}</text>
            </view>
            <view class="alert-overview-card__foot">
              <view class="alert-overview-card__dept">
                <text class="cicon-building-o alert-overview-card__dept-icon" aria-hidden="true" />
                <text>{{ alert.department }}</text>
              </view>
              <text class="alert-overview-card__time">{{ alert.time }}</text>
            </view>
            <view class="alert-overview-card__action">
              <text>{{ alert.action }}</text>
              <uni-icons type="arrowthinright" size="36" color="#1769e8" />
            </view>
          </view>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createAlertOverviewFixture } from '@/region/mock/alerts-overview';
  import AlertOverviewPrototypeCanvas from '@/region/components/alert-overview-prototype-canvas.vue';
  import UrgentAlertPrototypeCanvas from '@/region/components/urgent-alert-prototype-canvas.vue';
  import DisposedAlertPrototypeCanvas from '@/region/components/disposed-alert-prototype-canvas.vue';
  import { loadAlertFixture } from '@/region/shared/alert-live';

  uni.hideTabBar({ fail: () => {} });

  const fixture = ref(createAlertOverviewFixture());
  const isPrototypeVisual = ref(false);
  const isPrototypeCanvas = computed(
    () =>
      isPrototypeVisual.value &&
      fixture.value.scene === 'overview' &&
      currentTab.value === getTabIndex('all'),
  );
  const isUrgentPrototypeCanvas = computed(
    () =>
      isPrototypeVisual.value &&
      fixture.value.scene === 'overview' &&
      currentTab.value === getTabIndex('urgent'),
  );
  const getTabIndex = (level, tabs = fixture.value.tabs) => {
    const index = tabs.findIndex((tab) => tab.level === level);
    return index < 0 ? 0 : index;
  };
  const currentTab = ref(getTabIndex(fixture.value.initialLevel));
  const isDisposedPrototypeCanvas = computed(
    () =>
      isPrototypeVisual.value &&
      fixture.value.scene === 'disposed' &&
      currentTab.value === getTabIndex('all'),
  );

  const visibleAlerts = computed(() => {
    const active = fixture.value.tabs[currentTab.value]?.level;
    if (!active || active === 'all') return fixture.value.alerts;
    return fixture.value.alerts.filter((alert) => alert.level === active);
  });

  const filterSummary = computed(() => {
    const activeTab = fixture.value.tabs[currentTab.value];
    if (!activeTab || activeTab.level === 'all') return '';
    return `已筛选“${activeTab.label}”预警，共${activeTab.count}条`;
  });

  const selectTab = (index) => {
    currentTab.value = index;
  };
  const selectPrototypeUrgent = () => {
    isPrototypeVisual.value = false;
    selectTab(getTabIndex('urgent'));
  };
  const selectPrototypeHigh = () => {
    isPrototypeVisual.value = false;
    selectTab(getTabIndex('high'));
  };
  const selectPrototypeDisposedTab = (level) => {
    if (level === 'all') {
      selectTab(getTabIndex('all'));
      return;
    }

    isPrototypeVisual.value = false;
    selectTab(getTabIndex(level));
  };

  const goBack = () => {
    sheep.$router.go('/pages/index/index');
  };

  const openAlert = (alert) => {
    sheep.$router.go('/pages/region/alert-detail', {
      id: alert.id,
      prototypeScene: 'industrial-alert',
    });
  };
  const openPrototypeFirstAlert = () => {
    isPrototypeVisual.value = false;
    const firstAlert = fixture.value.alerts[0];
    if (firstAlert) openAlert(firstAlert);
  };
  const openPrototypeDisposedAlert = (alertId) => {
    isPrototypeVisual.value = false;
    const alert = fixture.value.alerts.find((item) => item.id === alertId);
    if (alert) openAlert(alert);
  };

  onLoad((options) => {
    const routeFixture = createAlertOverviewFixture(options);
    fixture.value = routeFixture;
    currentTab.value = getTabIndex(routeFixture.initialLevel, routeFixture.tabs);
    isPrototypeVisual.value = options?.prototypeVisual === '1';
    void loadAlertFixture(options).then((result) => {
      fixture.value = result.fixture;
      currentTab.value = getTabIndex(fixture.value.initialLevel, fixture.value.tabs);
      if (result.error && result.isDemo) {
        uni.showToast({ title: result.error.message, icon: 'none' });
      }
    });
  });
</script>

<style lang="scss" scoped>
  .alert-overview-page {
    min-height: 100vh;
    background: #fafbff;
    color: #071b3f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
    font-synthesis: none;
    text-rendering: geometricPrecision;
    filter: contrast(0.95) saturate(0.76) brightness(1.01);
  }

  .alert-overview-page text {
    display: inline-block;
    transform: scaleX(0.94);
    transform-origin: left center;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }

  .alert-overview-page text[class*='cicon-'] {
    transform: scaleX(0.96);
  }

  .alert-overview-header {
    position: relative;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    height: 117rpx;
    box-sizing: border-box;
    padding-top: 25rpx;
    border-bottom: 1rpx solid #dce5ef;
    background: #ffffff;
    filter: contrast(0.9) brightness(1.02);
  }

  .alert-overview-back {
    position: absolute;
    top: 31rpx;
    left: 29rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 54rpx;
    height: 54rpx;
    transform: translateY(2px);
  }

  .alert-overview-title {
    display: flex;
    align-items: center;
    flex-direction: column;
    line-height: 1;
    transform: translateX(-29rpx);
  }

  .alert-overview-page .alert-overview-title__main {
    position: relative;
    top: 3rpx;
    color: #061b3e;
    font-size: 33rpx;
    font-weight: 650;
    letter-spacing: 0;
    line-height: 35rpx;
    transform: translate(-3px, -2px) scaleX(0.97);
  }

  .alert-overview-page .alert-overview-title__sub {
    margin-top: 9rpx;
    color: #8a96a8;
    font-size: 20rpx;
    line-height: 25rpx;
    transform: translate(1px, 1px) scaleX(0.955);
  }

  .alert-overview-demo {
    position: absolute;
    top: 37rpx;
    right: 24rpx;
    min-width: 98rpx;
    height: 43rpx;
    box-sizing: border-box;
    border: 1rpx solid #ccd9ee;
    border-radius: 12rpx;
    background: #f8fbff;
    color: #1769e8;
    font-size: 18rpx;
    font-weight: 500;
    line-height: 41rpx;
    text-align: center;
  }

  .alert-overview-content {
    padding: 28rpx 23rpx 43rpx;
  }

  .alert-overview-summary {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    overflow: hidden;
    height: 134rpx;
    border: 2rpx solid #ead0cf;
    border-radius: 18rpx;
    background: #fff;
    filter: contrast(1.1) brightness(0.98);
  }

  .alert-overview-page.is-disposed .alert-overview-summary {
    filter: contrast(1.3) brightness(0.94);
  }

  .alert-overview-summary__item {
    display: flex;
    align-items: center;
    flex-direction: column;
    justify-content: center;
    border-right: 1rpx solid #eadede;
  }

  .alert-overview-summary__item:last-child {
    border-right: 0;
  }

  .alert-overview-page .alert-overview-summary__label {
    color: #848996;
    font-size: 16rpx;
    line-height: 22rpx;
    transform: translateY(2px) scaleX(0.94);
    transform-origin: center;
  }

  .alert-overview-page .alert-overview-summary__value {
    margin-top: 4rpx;
    color: #e14545;
    font-size: 42rpx;
    font-weight: 600;
    line-height: 48rpx;
    transform: scaleX(1.06);
  }

  .alert-overview-page .alert-overview-summary__meta {
    margin-top: 0;
    color: #8b919c;
    font-size: 16rpx;
    line-height: 22rpx;
    transform: translateY(-2px) scaleX(0.94);
    transform-origin: center;
  }

  .alert-overview-ai {
    display: flex;
    min-height: 143rpx;
    box-sizing: border-box;
    margin-top: 22rpx;
    padding: 22rpx 28rpx 17rpx;
    border: 1rpx solid #cfe0f1;
    border-radius: 17rpx;
    background: #edf5fe;
    filter: contrast(1.05) saturate(1.1) brightness(0.98);
    transform: translateY(1px);
  }

  .alert-overview-page.is-disposed .alert-overview-ai {
    transform: translate(4px, 1px);
  }

  .alert-overview-ai__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 49rpx;
    height: 49rpx;
    margin-right: 16rpx;
    color: #286cea;
    font-size: 45rpx;
    transform: translateX(-8rpx);
  }

  .alert-overview-ai__copy {
    display: flex;
    min-width: 0;
    padding-top: 10rpx;
    flex-direction: column;
  }

  .alert-overview-page .alert-overview-ai__title {
    display: inline-block;
    color: #071b3f;
    font-size: 21rpx;
    font-weight: 500;
    line-height: 30rpx;
    transform: translateX(-2px) scaleX(1.03);
    transform-origin: left center;
  }

  .alert-overview-page.is-disposed .alert-overview-ai__title {
    font-size: 21px;
  }

  .alert-overview-page .alert-overview-ai__text {
    display: inline-block;
    margin-top: 8rpx;
    color: #4e5f73;
    font-size: 17rpx;
    line-height: 30rpx;
    transform: translate(-2px, -5px) scaleX(1.01);
    transform-origin: left center;
  }

  .alert-overview-tabs {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 13rpx;
    margin-top: 24rpx;
    filter: contrast(1.1) brightness(0.98);
  }

  .alert-overview-page.is-disposed .alert-overview-tabs {
    margin-top: 1rpx;
    transform: translateY(-1px);
  }

  .alert-overview-tab {
    height: 56rpx;
    box-sizing: border-box;
    border: 2rpx solid #dde5ef;
    border-radius: 30rpx;
    background: #ffffff;
    color: #828d9d;
    font-size: 20px;
    font-weight: 400;
    line-height: 52rpx;
    text-align: center;
  }

  .alert-overview-tab.is-active {
    border-color: #2a6ff0;
    background: #f7fbff;
    color: #1769e8;
    font-weight: 500;
  }

  .alert-overview-page .alert-overview-tab text {
    position: relative;
    top: 5rpx;
    transform: translateY(-3px) scaleX(0.94);
    transform-origin: center;
  }

  .alert-overview-page.is-disposed .alert-overview-tab text {
    font-weight: 600;
  }

  .alert-overview-info {
    display: flex;
    align-items: center;
    min-height: 58rpx;
    box-sizing: border-box;
    margin-top: 22rpx;
    padding: 12rpx 21rpx 12rpx 5rpx;
    border: 1rpx solid #d9e2ed;
    border-radius: 10rpx;
    background: #ffffff;
    color: #798493;
    font-size: 17rpx;
    line-height: 26rpx;
    filter: contrast(1.1) brightness(0.98);
    transform: translateY(3px);
  }

  .alert-overview-page.is-disposed .alert-overview-info {
    transform: translate(1px, 2px);
  }

  .alert-overview-info text {
    font-size: 16px;
    margin-left: 12rpx;
    transform: translateY(-2px) scaleX(0.72);
  }

  .alert-overview-filter-note {
    display: flex;
    align-items: center;
    height: 41px;
    box-sizing: border-box;
    margin-top: 22px;
    color: #e14b48;
    font-size: 20px;
    line-height: 30px;
  }

  .alert-overview-page .alert-overview-filter-note text {
    margin-left: 10px;
    transform: translateY(-1px) scaleX(0.94);
  }

  .alert-overview-filter-note + .alert-overview-list {
    margin-top: 15px;
  }

  .alert-overview-list {
    margin-top: 25rpx;
  }

  .alert-overview-card {
    position: relative;
    overflow: hidden;
    height: 277rpx;
    box-sizing: border-box;
    margin-bottom: 19rpx;
    padding: 26rpx 20rpx 17rpx 24rpx;
    border: 1rpx solid #d8e1eb;
    border-radius: 23px;
    background: #ffffff;
    box-shadow: 0 7rpx 20rpx rgba(31, 77, 129, 0.06);
    filter: contrast(1.05) brightness(0.98);
  }

  .alert-overview-card:nth-child(1) {
    transform: translateY(1px);
  }

  .alert-overview-page.is-disposed .alert-overview-card:nth-child(1) {
    transform: none;
  }

  .alert-overview-card:nth-child(1) .alert-overview-card__title {
    transform: translate(1px, 1px) scaleX(1.04);
  }

  .alert-overview-card:nth-child(2) .alert-overview-card__title {
    transform: translateX(1px) scaleX(1.04);
  }

  .alert-overview-card:nth-child(2) .alert-overview-card__delta {
    transform: translate(5px, -1px) scaleX(1);
  }

  .alert-overview-card:nth-child(2) .alert-overview-card__action {
    transform: translate(-2px, 1px);
  }

  .alert-overview-card:nth-child(3) {
    transform: translateY(-1px);
  }

  .alert-overview-page.is-disposed .alert-overview-card:nth-child(3) {
    transform: translate(1px, -1px);
  }

  .alert-overview-card:nth-child(3) .alert-overview-card__title {
    transform: translateX(4px) scaleX(1.04);
  }

  .alert-overview-card:nth-child(3) .alert-overview-card__delta {
    transform: translate(2px, -2px) scaleX(0.92);
  }

  .alert-overview-card:nth-child(4) {
    transform: translate(1px, -1px);
    height: 322px;
  }

  .alert-overview-card:nth-child(4) .alert-overview-card__tag {
    transform: translateY(-3px) scaleX(0.92);
  }

  .alert-overview-card:nth-child(4) .alert-overview-card__status {
    transform: translate(-3px, -2px) scaleX(1);
  }

  .alert-overview-card:nth-child(4) .alert-overview-card__title {
    transform: translate(4px, -1px) scaleX(1.07);
  }

  .alert-overview-card:nth-child(4) .alert-overview-card__delta {
    transform: translate(8px, 2px) scaleX(1);
  }

  .alert-overview-card:nth-child(4) .alert-overview-card__foot {
    transform: translateY(6px);
  }

  .alert-overview-card:nth-child(4) .alert-overview-card__dept > text:last-child {
    transform: scaleX(0.94);
  }

  .alert-overview-card:nth-child(4) .alert-overview-card__action {
    transform: translate(-3px, 8px);
  }

  .alert-overview-card__stripe {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 1px;
    width: 8px;
    background: #2d7df3;
  }

  .alert-overview-card.is-urgent .alert-overview-card__stripe {
    background: #e94b43;
  }

  .alert-overview-card.is-high .alert-overview-card__stripe {
    background: #ff8a3d;
  }

  .alert-overview-card.is-watch .alert-overview-card__stripe {
    background: #2d7df3;
  }

  .alert-overview-card__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .alert-overview-page .alert-overview-card__tag {
    min-width: 64rpx;
    height: 36rpx;
    box-sizing: border-box;
    border: 1rpx solid #f2d3cf;
    border-radius: 18rpx;
    background: #fff4f2;
    color: #e54b43;
    font-size: 19px;
    font-weight: 500;
    line-height: 34rpx;
    text-align: center;
    transform: translate(1px, -1px) scaleX(1);
    transform-origin: center;
  }

  .alert-overview-page.is-disposed .alert-overview-card__tag {
    font-size: 20px;
    font-weight: 600;
  }

  .alert-overview-card.is-high .alert-overview-card__tag {
    border-color: #f3dfc9;
    background: #fff7ec;
    color: #e27826;
  }

  .alert-overview-card.is-watch .alert-overview-card__tag {
    border-color: #cfe0ff;
    background: #f2f7ff;
    color: #2c6ee8;
  }

  .alert-overview-card__status {
    color: #888f9c;
    font-size: 18px;
    line-height: 28rpx;
    transform: translateX(-2px) scaleX(0.94);
  }

  .alert-overview-page.is-disposed .alert-overview-card__status {
    font-size: 19px;
  }

  .alert-overview-page .alert-overview-card__title {
    display: inline-block;
    margin-top: 14rpx;
    color: #071b3f;
    font-size: 25px;
    font-weight: 500;
    line-height: 34rpx;
    transform: scaleX(1.04);
    transform-origin: left center;
  }

  .alert-overview-page.is-disposed .alert-overview-card__title {
    font-weight: 600;
  }

  .alert-overview-card__value-row {
    display: flex;
    align-items: baseline;
    margin-top: 8rpx;
  }

  .alert-overview-page .alert-overview-card__value {
    color: #071b3f;
    font-size: 41rpx;
    font-weight: 500;
    line-height: 52rpx;
    transform: scaleX(1.02);
  }

  .alert-overview-page.is-disposed .alert-overview-card__value {
    font-weight: 700;
  }

  .alert-overview-card:nth-child(1) .alert-overview-card__value {
    transform: translateX(-1px) scaleX(1.02);
  }

  .alert-overview-card:nth-child(2) .alert-overview-card__value {
    transform: translate(1px, -1px) scaleX(1.02);
  }

  .alert-overview-card:nth-child(3) .alert-overview-card__value {
    transform: translate(0, -2px) scaleX(1.08);
  }

  .alert-overview-card:nth-child(4) .alert-overview-card__value {
    transform: translate(2px, 2px) scaleX(1.02);
  }

  .alert-overview-page .alert-overview-card__delta {
    margin-left: 11rpx;
    color: #de6165;
    font-size: 20px;
    font-weight: 500;
    line-height: 28rpx;
    transform: translateX(3px) scaleX(0.98);
  }

  .alert-overview-page.is-disposed .alert-overview-card__delta {
    font-weight: 300;
  }

  .alert-overview-card__foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 14rpx;
    color: #939aa5;
    font-size: 17rpx;
    line-height: 28rpx;
    transform: translateY(-3px);
  }

  .alert-overview-card__dept {
    display: flex;
    align-items: center;
    min-width: 0;
  }

  .alert-overview-card__dept-icon {
    margin-right: 9rpx;
    color: #9ba4af;
    font-size: 26px;
    transform: translateY(-2px);
  }

  .alert-overview-page .alert-overview-card__dept > text:last-child {
    font-size: 19px;
    transform: translate(2px, -1px) scaleX(0.94);
  }

  .alert-overview-page.is-disposed .alert-overview-card__dept > text:last-child {
    font-size: 18.5px;
  }

  .alert-overview-card__time {
    flex: none;
  }

  .alert-overview-card__action {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    margin-top: 10rpx;
    color: #1769e8;
    font-size: 18rpx;
    font-weight: 600;
    line-height: 34rpx;
    transform: translateX(-2px);
    transform-origin: right center;
  }

  .alert-overview-page .alert-overview-card__action > text:first-child {
    font-size: 20px;
    transform: translateX(-3px) scaleX(0.98);
  }
</style>
