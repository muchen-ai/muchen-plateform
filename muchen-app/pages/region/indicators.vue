<template>
  <s-layout navbar="none" :tabbar="''" :bgStyle="pageBackground">
    <view class="data-sector-page">
      <view class="data-sector-header">
        <view
          class="data-sector-header__back"
          aria-label="返回"
          role="button"
          tabindex="0"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="56" color="#0b2142" />
        </view>
        <view class="data-sector-header__copy" :aria-label="`${fixture.header.title}，${fixture.header.subtitle}`">
          <text class="data-sector-header__title">{{ fixture.header.title }}</text>
          <text class="data-sector-header__subtitle">{{ fixture.header.subtitle }}</text>
        </view>
        <view
          class="data-sector-header__filter"
          aria-label="筛选全部数据"
          role="button"
          tabindex="0"
          @tap="showFilterFeedback"
          @keydown.enter.prevent="showFilterFeedback"
          @keydown.space.prevent="showFilterFeedback"
        >
          <canvas
            id="dataSectorFilterIcon"
            canvas-id="dataSectorFilterIcon"
            class="data-sector-header__filter-canvas"
            aria-hidden="true"
          />
        </view>
      </view>

      <view class="data-sector-content">
        <view class="data-sector-search" role="search">
          <uni-icons type="search" size="45" color="#7c8494" />
          <input
            v-model="keyword"
            class="data-sector-search__input"
            type="text"
            role="searchbox"
            aria-label="搜索指标、板块或部门"
            :placeholder="fixture.header.searchPlaceholder"
            confirm-type="search"
            @confirm="submitSearch"
            @keydown.enter.prevent="submitSearch"
          />
          <view
            v-if="fixture.scene === 'sector' || fixture.scene === 'department'"
            class="data-sector-search__action"
            aria-label="搜索"
            role="button"
            tabindex="0"
            @tap="submitSearch"
            @keydown.enter.prevent="submitSearch"
            @keydown.space.prevent="submitSearch"
          >
            搜索
          </view>
          <view
            v-else
            class="data-sector-search__clear"
            aria-label="清空搜索关键词"
            role="button"
            tabindex="0"
            @tap="clearSearch"
            @keydown.enter.prevent="clearSearch"
            @keydown.space.prevent="clearSearch"
          >
            <uni-icons type="closeempty" size="25" color="#ffffff" />
          </view>
        </view>

        <view class="data-sector-tabs" aria-label="数据浏览方式">
          <view
            v-for="tab in fixture.tabs"
            :key="tab.key"
            :class="['data-sector-tab', { 'is-active': currentTab === tab.key }]"
            :aria-label="`切换到${tab.label}`"
            :aria-pressed="currentTab === tab.key"
            role="button"
            tabindex="0"
            @tap="selectTab(tab.key)"
            @keydown.enter.prevent="selectTab(tab.key)"
            @keydown.space.prevent="selectTab(tab.key)"
          >
            <text>{{ tab.label }}</text>
          </view>
        </view>

        <view
          v-if="fixture.scene !== 'search-empty'"
          class="data-sector-heading"
          :aria-label="`${fixture.section.title}，${fixture.section.totalLabel}`"
        >
          <view class="data-sector-heading__title">
            <view class="data-sector-heading__accent" aria-hidden="true" />
            <text>{{ fixture.section.title }}</text>
          </view>
          <text class="data-sector-heading__count">{{ fixture.section.totalLabel }}</text>
        </view>

        <IndicatorSearchEmpty
          v-if="fixture.scene === 'search-empty'"
          :state="fixture.emptyState"
          @clear="clearSearch"
        />
        <IndicatorDepartmentList
          v-else-if="fixture.scene === 'department'"
          :departments="fixture.departments"
          :footer="fixture.footer"
          @open="openDepartment"
        />
        <view v-else-if="fixture.scene === 'search-results'" class="data-search-results">
          <view class="data-search-summary">
            <text class="data-search-summary__label">{{ fixture.searchSummary.relatedLabel }}</text>
            <view class="data-search-summary__count">
              <text>{{ fixture.searchSummary.count }}</text>
              <text>{{ fixture.searchSummary.unitLabel }}</text>
            </view>
          </view>

          <view class="data-search-list">
            <view
              v-for="result in fixture.results"
              :key="result.id"
              class="data-search-result"
              :aria-label="`查看${result.title}搜索结果`"
              role="button"
              tabindex="0"
              @tap="openSearchResult(result)"
              @keydown.enter.prevent="openSearchResult(result)"
              @keydown.space.prevent="openSearchResult(result)"
            >
              <view class="data-search-result__icon" aria-hidden="true">
                <canvas
                  :id="`dataSearchIcon-${result.id}`"
                  :canvas-id="`dataSearchIcon-${result.id}`"
                  class="data-search-result__canvas"
                  :data-search-icon="result.icon"
                />
              </view>
              <view class="data-search-result__copy">
                <text class="data-search-result__title">{{ result.title }}</text>
                <text class="data-search-result__meta">{{ result.meta }}</text>
                <text class="data-search-result__update">{{ result.update }}</text>
              </view>
              <uni-icons
                class="data-search-result__arrow"
                type="right"
                size="34"
                color="#0b2142"
              />
            </view>
          </view>
          <text class="data-search-results__footer">已展示全部搜索结果</text>
        </view>

        <view v-else class="data-sector-grid">
          <view
            v-for="sector in fixture.sectors"
            :key="sector.id"
            class="data-sector-card"
            :class="{ 'has-two-line-description': sector.descriptionLines === 2 }"
            :aria-label="`查看${sector.name}板块详情`"
            role="button"
            tabindex="0"
            @tap="openSector(sector)"
            @keydown.enter.prevent="openSector(sector)"
            @keydown.space.prevent="openSector(sector)"
          >
            <view class="data-sector-card__icon" aria-hidden="true">
              <canvas
                :id="`dataSectorIcon-${sector.id}`"
                :canvas-id="`dataSectorIcon-${sector.id}`"
                class="data-sector-card__canvas"
                :data-sector-icon="sector.icon"
              />
            </view>
            <view class="data-sector-card__copy">
              <text class="data-sector-card__name">{{ sector.name }}</text>
              <text class="data-sector-card__description">{{ sector.description }}</text>
              <text class="data-sector-card__count">{{ sector.count }}条责任项</text>
            </view>
            <uni-icons
              class="data-sector-card__arrow"
              type="right"
              size="34"
              color="#0b2142"
            />
          </view>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { getCurrentInstance, nextTick, onMounted, ref } from 'vue';
  import { onLoad, onResize, onUnload } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import {
    createIndicatorsFixture,
    decodeIndicatorRouteKeyword,
    encodeIndicatorRouteKeyword,
    normalizeIndicatorKeyword,
    readIndicatorOption,
  } from '@/region/mock/indicators';
  import IndicatorDepartmentList from '@/region/components/indicator-department-list.vue';
  import IndicatorSearchEmpty from '@/region/components/indicator-search-empty.vue';
  import { drawIndicatorIcons } from '@/region/shared/indicator-canvas';
  uni.hideTabBar({ fail: () => {} });

  const pageBackground = Object.freeze({ backgroundColor: '#fafbff' });
  const fixture = ref(createIndicatorsFixture());
  const keyword = ref('');
  const currentTab = ref('sector');
  const prototypeVisual = ref(false);
  const instance = getCurrentInstance();
  let iconRedrawTimer = null;
  let iconsDisposed = false;

  const withPrototypeVisual = (params) =>
    prototypeVisual.value ? { ...params, prototypeVisual: '1' } : { ...params };
  const goBack = () => sheep.$router.go('/pages/index/index');

  const showFilterFeedback = () => {
    const titles = {
      sector: '当前展示全部主题板块',
      'search-results': '当前展示全部搜索结果',
      'search-empty': '当前搜索没有匹配数据',
      department: '当前展示全部责任部门',
    };
    const title = titles[fixture.value.scene] || titles.sector;
    uni.showToast({ title, icon: 'none' });
  };

  const submitSearch = () => {
    const normalizedKeyword = normalizeIndicatorKeyword(keyword.value);
    if (!normalizedKeyword) {
      uni.showToast({ title: '请输入搜索内容', icon: 'none' });
      return;
    }
    const prototypeScene = fixture.value.scene === 'search-empty'
      && normalizedKeyword === fixture.value.keyword
      ? 'search-empty'
      : 'search-results';
    sheep.$router.go('/pages/region/indicators',
      withPrototypeVisual({ prototypeScene, keyword: encodeIndicatorRouteKeyword(normalizedKeyword) }),
    );
  };

  const clearSearch = () => {
    keyword.value = '';
    sheep.$router.go('/pages/region/indicators',
      withPrototypeVisual({ prototypeScene: 'sector' }),
    );
  };

  const selectTab = (tabKey) => {
    if (tabKey === 'sector') {
      if (fixture.value.scene === 'department') {
        sheep.$router.go('/pages/region/indicators',
          withPrototypeVisual({ prototypeScene: 'sector' }),
        );
        return;
      }
      currentTab.value = 'sector';
      return;
    }
    if (fixture.value.scene === 'department') {
      currentTab.value = 'department';
      return;
    }
    sheep.$router.go('/pages/region/indicators',
      withPrototypeVisual({ prototypeScene: 'department' }),
    );
  };

  const openSector = (sector) => {
    if (!sector.detailScene) {
      uni.showToast({ title: `${sector.name}板块详情为演示入口`, icon: 'none' });
      return;
    }
    sheep.$router.go('/pages/region/sector-detail',
      withPrototypeVisual({ prototypeScene: 'economic-situation', sector: sector.id }),
    );
  };

  const openSearchResult = (result) => {
    if (!result.destination) {
      uni.showToast({ title: `${result.title}详情为演示入口`, icon: 'none' });
      return;
    }
    const params = {
      prototypeScene: result.destination.prototypeScene,
      ...(result.destination.sector ? { sector: result.destination.sector } : {}),
      ...(result.destination.code ? { code: result.destination.code } : {}),
    };
    sheep.$router.go(result.destination.path, withPrototypeVisual(params));
  };

  const openDepartment = (department) => {
    if (!department.destination) {
      uni.showToast({ title: `${department.name}部门详情为演示入口`, icon: 'none' });
      return;
    }
    sheep.$router.go(department.destination.path,
      withPrototypeVisual({ prototypeScene: department.destination.prototypeScene }),
    );
  };

  const drawSectorIcons = () => {
    nextTick(() => {
      if (iconsDisposed) return;
      const items = fixture.value.scene === 'search-results'
        ? fixture.value.results
        : fixture.value.scene === 'department'
          ? fixture.value.departments
          : fixture.value.sectors || [];
      drawIndicatorIcons({ instance, items, scene: fixture.value.scene });
    });
  };

  const scheduleIconRedraw = () => {
    if (iconsDisposed) return;
    if (iconRedrawTimer !== null) clearTimeout(iconRedrawTimer);
    iconRedrawTimer = setTimeout(() => {
      iconRedrawTimer = null;
      drawSectorIcons();
    }, 80);
  };

  const disposeIcons = () => {
    iconsDisposed = true;
    if (iconRedrawTimer !== null) clearTimeout(iconRedrawTimer);
    iconRedrawTimer = null;
  };

  onLoad((options = {}) => {
    fixture.value = createIndicatorsFixture(options);
    currentTab.value = fixture.value.scene === 'department' ? 'department' : 'sector';
    keyword.value = fixture.value.keyword
      || decodeIndicatorRouteKeyword(readIndicatorOption(options, 'keyword'));
    prototypeVisual.value = readIndicatorOption(options, 'prototypeVisual') === '1';
  });
  onMounted(drawSectorIcons);
  onResize(scheduleIconRedraw);
  onUnload(disposeIcons);
</script>

<style lang="scss" scoped>
  .data-sector-page {
    min-height: 100vh;
    box-sizing: border-box;
    background: #fafbff;
    color: #0b2142;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
    font-synthesis: none;
    text-rendering: geometricPrecision;
  }

  .data-sector-header {
    position: relative;
    display: flex;
    height: 118rpx;
    align-items: flex-start;
    justify-content: center;
    box-sizing: border-box;
    border-bottom: 2rpx solid #e3e8ef;
    background: #ffffff;
  }

  .data-sector-header__back,
  .data-sector-header__filter {
    position: absolute;
    top: 34rpx;
    display: flex;
    width: 52rpx;
    height: 52rpx;
    align-items: center;
    justify-content: center;
  }

  .data-sector-header__back {
    left: 29rpx;
    top: 32rpx;
  }

  .data-sector-header__filter {
    right: 30rpx;
  }

  .data-sector-header__copy {
    display: flex;
    align-items: center;
    padding-top: 25rpx;
    flex-direction: column;
    transform: translateX(-34rpx);
  }

  .data-sector-header__title {
    color: #081f41;
    font-size: 36px;
    font-weight: 600;
    letter-spacing: 1px;
    line-height: 43px;
    transform: scaleX(1.018);
    transform-origin: center;
  }

  .data-sector-header__subtitle {
    margin-top: 6rpx;
    color: #7f8795;
    font-size: 22px;
    line-height: 28px;
    transform: scaleX(0.98);
    transform-origin: center;
  }

  .data-sector-header__filter-canvas {
    width: 36rpx;
    height: 36rpx;
  }

  .data-sector-content {
    padding: 28rpx 23rpx 60rpx;
  }

  .data-sector-search {
    display: flex;
    height: 78rpx;
    align-items: center;
    box-sizing: border-box;
    border: 2rpx solid #dce3ed;
    border-radius: 20rpx;
    padding: 0 27rpx 0 20rpx;
    background: #ffffff;
    box-shadow: 0 7rpx 20rpx rgba(40, 72, 112, 0.035);
  }

  .data-sector-search__input {
    height: 74rpx;
    min-width: 0;
    margin-left: 18rpx;
    padding: 0;
    color: #102443;
    flex: 1;
    font-size: 27px;
    line-height: 74rpx;
    transform: translate(1px, 1px) scaleX(0.97);
    transform-origin: left center;
  }

  .data-sector-search__input::placeholder {
    color: #9ba2af;
  }

  .data-sector-search__action {
    display: flex;
    height: 60rpx;
    align-items: center;
    justify-content: center;
    margin-left: 14rpx;
    color: #2466dd;
    font-size: 22px;
    line-height: 60rpx;
  }

  .data-sector-search__clear {
    display: flex;
    width: 34rpx;
    height: 34rpx;
    align-items: center;
    justify-content: center;
    margin-left: 14rpx;
    border-radius: 50%;
    background: #2568e9;
    flex: none;
  }

  .data-sector-tabs {
    display: grid;
    height: 76rpx;
    box-sizing: border-box;
    margin-top: 24rpx;
    border-radius: 19rpx;
    padding: 6rpx;
    background: #eef1f8;
    grid-template-columns: repeat(2, 1fr);
  }

  .data-sector-tab {
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 16rpx;
    color: #7d8593;
    font-size: 26px;
    line-height: 64rpx;
  }

  .data-sector-tab text {
    transform: translateY(2px);
  }

  .data-sector-tab.is-active {
    background: #ffffff;
    box-shadow: 0 6rpx 16rpx rgba(31, 68, 119, 0.06);
    color: #1764df;
    font-weight: 600;
  }

  .data-sector-heading {
    display: flex;
    height: 42rpx;
    align-items: center;
    justify-content: space-between;
    margin-top: 29rpx;
  }

  .data-sector-heading__title {
    display: flex;
    align-items: center;
  }

  .data-sector-heading__accent {
    width: 6rpx;
    height: 35rpx;
    margin-right: 16rpx;
    border-radius: 4rpx;
    background: #2568ef;
  }

  .data-sector-heading__title text {
    color: #0a2142;
    font-size: 34px;
    font-weight: 600;
    line-height: 42rpx;
    transform: translate(-1px, 2px);
  }

  .data-sector-heading__count {
    color: #7e8490;
    font-size: 22px;
    line-height: 32rpx;
  }

  .data-search-results {
    margin-top: 24rpx;
  }

  .data-search-summary {
    display: flex;
    height: 98rpx;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    border: 2rpx solid #dce4f0;
    border-radius: 20rpx;
    padding: 0 25rpx;
    background: #f6f8ff;
  }

  .data-search-summary__label {
    color: #6f7888;
    font-size: 22px;
    line-height: 32rpx;
  }

  .data-search-summary__count {
    display: flex;
    align-items: baseline;
    color: #2568e9;
  }

  .data-search-summary__count text:first-child {
    font-size: 42px;
    font-weight: 600;
    line-height: 52rpx;
  }

  .data-search-summary__count text:last-child {
    margin-left: 9rpx;
    font-size: 20px;
    line-height: 30rpx;
  }

  .data-search-list {
    overflow: hidden;
    margin-top: 20rpx;
    border: 2rpx solid #dce4ed;
    border-radius: 20rpx;
    background: #ffffff;
    box-shadow: 0 8rpx 22rpx rgba(33, 72, 120, 0.04);
  }

  .data-search-result {
    position: relative;
    display: flex;
    min-height: 138rpx;
    align-items: center;
    box-sizing: border-box;
    border-bottom: 2rpx solid #e7ebf1;
    padding: 19rpx 24rpx;
  }

  .data-search-result:last-child {
    border-bottom: 0;
  }

  .data-search-result__icon {
    display: flex;
    width: 72rpx;
    height: 72rpx;
    align-items: center;
    justify-content: center;
    border-radius: 18rpx;
    background: #f1f5fe;
    flex: none;
  }

  .data-search-result__canvas {
    width: 50rpx;
    height: 50rpx;
  }

  .data-search-result__copy {
    display: flex;
    min-width: 0;
    justify-content: center;
    margin-left: 20rpx;
    flex: 1;
    flex-direction: column;
  }

  .data-search-result__title {
    overflow: hidden;
    color: #0a2142;
    font-size: 26px;
    font-weight: 600;
    line-height: 36px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .data-search-result__meta,
  .data-search-result__update {
    color: #848c99;
    font-size: 18px;
    line-height: 27px;
  }

  .data-search-result__meta {
    margin-top: 3rpx;
  }

  .data-search-result__update {
    margin-top: 1rpx;
  }

  .data-search-result__arrow {
    margin-left: 12rpx;
    flex: none;
  }

  .data-search-results__footer {
    display: block;
    margin-top: 23rpx;
    color: #979eaa;
    font-size: 18px;
    line-height: 28rpx;
    text-align: center;
  }

  .data-sector-grid {
    display: grid;
    margin-top: 23rpx;
    gap: 18rpx 19rpx;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .data-sector-card {
    position: relative;
    display: flex;
    min-height: 168rpx;
    align-items: center;
    box-sizing: border-box;
    overflow: hidden;
    border: 3rpx solid #dce4ed;
    border-radius: 21rpx;
    padding: 0 18rpx 0 21rpx;
    background: #ffffff;
    box-shadow: 0 8rpx 22rpx rgba(33, 72, 120, 0.045);
  }

  .data-sector-card.has-two-line-description {
    min-height: 180rpx;
  }

  .data-sector-card__icon {
    display: flex;
    width: 76rpx;
    height: 76rpx;
    align-items: center;
    justify-content: center;
    flex: none;
    border-radius: 18rpx;
    background: #f1f5fe;
  }

  .data-sector-card__canvas {
    width: 54rpx;
    height: 54rpx;
  }

  .data-sector-card__copy {
    display: flex;
    min-width: 0;
    align-self: stretch;
    justify-content: center;
    padding: 0 0 0 20rpx;
    flex: 1;
    flex-direction: column;
    transform: translateY(1px);
  }

  .data-sector-card:nth-child(1) .data-sector-card__copy {
    transform: translateY(2px);
  }

  .data-sector-card:nth-child(2) .data-sector-card__copy,
  .data-sector-card:nth-child(4) .data-sector-card__copy {
    transform: translate(-1px, 3px);
  }

  .data-sector-card:nth-child(3) .data-sector-card__copy {
    transform: translateY(3px);
  }

  .data-sector-card:nth-child(6) .data-sector-card__copy,
  .data-sector-card:nth-child(8) .data-sector-card__copy {
    transform: translate(-1px, 1px);
  }

  .data-sector-card:nth-child(5) .data-sector-card__copy,
  .data-sector-card:nth-child(7) .data-sector-card__copy {
    transform: translateY(0);
  }

  .data-sector-card__name {
    overflow: hidden;
    color: #0a2142;
    font-size: 26px;
    font-weight: 600;
    line-height: 34px;
    text-overflow: ellipsis;
    transform: scaleX(0.99);
    transform-origin: left center;
    white-space: nowrap;
  }

  .data-sector-card__description {
    display: -webkit-box;
    overflow: hidden;
    margin-top: 9rpx;
    color: #848b98;
    font-size: 18px;
    line-height: 26px;
    transform: translateX(-1px) scaleX(0.96);
    transform-origin: left center;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .data-sector-card__count {
    margin-top: 18rpx;
    color: #2567df;
    font-size: 18px;
    line-height: 25px;
    transform: translateX(-1px) scaleX(0.98);
    transform-origin: left center;
  }

  .data-sector-card.has-two-line-description .data-sector-card__count {
    transform: translate(-1px, 3px) scaleX(0.98);
  }

  .data-sector-card__arrow {
    flex: none;
    margin-left: 5rpx;
    transform: translateX(5px);
  }
</style>
