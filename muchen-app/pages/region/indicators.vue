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
        <view class="data-sector-header__copy" aria-label="全部数据，23个专题 · 281条责任项">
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

        <view class="data-sector-heading" aria-label="主题板块，共8个一级板块">
          <view class="data-sector-heading__title">
            <view class="data-sector-heading__accent" aria-hidden="true" />
            <text>{{ fixture.section.title }}</text>
          </view>
          <text class="data-sector-heading__count">{{ fixture.section.totalLabel }}</text>
        </view>

        <view class="data-sector-grid">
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
    normalizeIndicatorKeyword,
  } from '@/region/mock/indicators';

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
    uni.showToast({ title: '当前展示全部主题板块', icon: 'none' });
  };

  const submitSearch = () => {
    const normalizedKeyword = normalizeIndicatorKeyword(keyword.value);
    if (!normalizedKeyword) {
      uni.showToast({ title: '请输入搜索内容', icon: 'none' });
      return;
    }
    sheep.$router.go('/pages/region/indicators',
      withPrototypeVisual({ prototypeScene: 'search-results', keyword: normalizedKeyword }),
    );
  };

  const selectTab = (tabKey) => {
    if (tabKey === 'sector') {
      currentTab.value = 'sector';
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

  const createIconContext = (sector) => {
    // #ifdef H5
    const root = instance?.proxy?.$el;
    const host = root?.querySelector?.(`#dataSectorIcon-${sector.id}`);
    const target = host?.querySelector?.('canvas') || host;
    if (target?.getContext) {
      const size = Number(host?.getBoundingClientRect?.().width || 54);
      const pixelRatio = Math.max(Number(uni.getSystemInfoSync().pixelRatio || 1), 1);
      target.width = Math.round(size * pixelRatio);
      target.height = Math.round(size * pixelRatio);
      const context = target.getContext('2d');
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      return { context, size, isH5: true };
    }
    // #endif

    const size = (Number(uni.getSystemInfoSync().windowWidth || 750) / 750) * 54;
    return {
      context: uni.createCanvasContext(`dataSectorIcon-${sector.id}`, instance?.proxy),
      size,
      isH5: false,
    };
  };

  const setStroke = (context, color, width) => {
    if (typeof context.setStrokeStyle === 'function') context.setStrokeStyle(color);
    else context.strokeStyle = color;
    if (typeof context.setLineWidth === 'function') context.setLineWidth(width);
    else context.lineWidth = width;
    if (typeof context.setLineCap === 'function') context.setLineCap('round');
    else context.lineCap = 'round';
    if (typeof context.setLineJoin === 'function') context.setLineJoin('round');
    else context.lineJoin = 'round';
  };

  const line = (context, points, close = false) => {
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    if (close) context.closePath();
    context.stroke();
  };

  const drawTrend = (context) => {
    line(context, [
      [8, 9],
      [8, 39],
      [42, 39],
    ]);
    line(context, [
      [12, 32],
      [21, 23],
      [28, 29],
      [40, 13],
    ]);
    line(context, [
      [33, 13],
      [40, 13],
      [40, 20],
    ]);
  };

  const drawBuilding = (context) => {
    line(context, [
      [8, 40],
      [42, 40],
    ]);
    line(context, [
      [12, 40],
      [12, 17],
      [27, 9],
      [27, 40],
    ]);
    line(context, [
      [27, 24],
      [38, 24],
      [38, 40],
    ]);
    [[18, 20], [18, 28], [18, 35]].forEach(([x, y]) => line(context, [[x, y], [x, y + 1]]));
  };

  const drawLeaf = (context) => {
    context.beginPath();
    context.moveTo(24, 38);
    context.bezierCurveTo(11, 36, 7, 27, 8, 17);
    context.bezierCurveTo(18, 17, 25, 23, 24, 34);
    context.stroke();
    context.beginPath();
    context.moveTo(24, 35);
    context.bezierCurveTo(26, 21, 33, 14, 42, 14);
    context.bezierCurveTo(43, 26, 36, 34, 24, 35);
    context.stroke();
    line(context, [
      [24, 34],
      [24, 41],
    ]);
  };

  const drawLayers = (context) => {
    line(context, [[7, 17], [24, 8], [41, 17], [24, 26], [7, 17]], true);
    line(context, [[8, 25], [24, 34], [40, 25]]);
    line(context, [[8, 33], [24, 42], [40, 33]]);
  };

  const drawPeople = (context) => {
    context.beginPath();
    context.arc(18, 19, 8, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.arc(32, 19, 8, -Math.PI * 0.68, Math.PI * 0.68);
    context.stroke();
    context.beginPath();
    context.arc(18, 39, 13, Math.PI * 1.05, Math.PI * 1.95);
    context.stroke();
    context.beginPath();
    context.arc(33, 39, 12, Math.PI * 1.08, Math.PI * 1.92);
    context.stroke();
  };

  const drawSpark = (context) => {
    line(context, [[24, 8], [28, 20], [39, 24], [28, 28], [24, 41], [19, 28], [8, 24], [19, 20], [24, 8]], true);
    line(context, [[36, 8], [36, 15]]);
    line(context, [[32.5, 11.5], [39.5, 11.5]]);
    line(context, [[40, 29], [40, 34]]);
    line(context, [[37.5, 31.5], [42.5, 31.5]]);
  };

  const drawShield = (context) => {
    line(context, [[9, 12], [39, 12], [38, 29], [34, 36], [24, 42], [14, 36], [10, 29], [9, 12]], true);
    line(context, [[24, 20], [24, 29]]);
    line(context, [[24, 34], [24, 35]]);
  };

  const drawDatabase = (context) => {
    context.beginPath();
    context.ellipse(24, 13, 15, 7, 0, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(9, 13);
    context.lineTo(9, 34);
    context.bezierCurveTo(9, 43, 39, 43, 39, 34);
    context.lineTo(39, 13);
    context.stroke();
    context.beginPath();
    context.moveTo(9, 23);
    context.bezierCurveTo(9, 32, 39, 32, 39, 23);
    context.stroke();
    context.beginPath();
    context.moveTo(9, 33);
    context.bezierCurveTo(9, 42, 39, 42, 39, 33);
    context.stroke();
  };

  const iconDrawers = Object.freeze({
    trend: drawTrend,
    building: drawBuilding,
    leaf: drawLeaf,
    layers: drawLayers,
    people: drawPeople,
    spark: drawSpark,
    shield: drawShield,
    database: drawDatabase,
  });

  const drawSectorIcon = (sector) => {
    const { context, size, isH5 } = createIconContext(sector);
    if (!context) return;
    context.clearRect?.(0, 0, size, size);
    context.save?.();
    context.scale(size / 48, size / 48);
    setStroke(context, sector.color, 2.8);
    iconDrawers[sector.icon]?.(context);
    context.restore?.();
    if (!isH5) context.draw?.();
  };

  const drawFilterIcon = () => {
    // #ifdef H5
    const root = instance?.proxy?.$el;
    const host = root?.querySelector?.('#dataSectorFilterIcon');
    const target = host?.querySelector?.('canvas') || host;
    if (target?.getContext) {
      const size = Number(host?.getBoundingClientRect?.().width || 40);
      const pixelRatio = Math.max(Number(uni.getSystemInfoSync().pixelRatio || 1), 1);
      target.width = Math.round(size * pixelRatio);
      target.height = Math.round(size * pixelRatio);
      const context = target.getContext('2d');
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.scale(size / 40, size / 40);
      setStroke(context, '#0b2142', 2.7);
      line(context, [[4, 5], [36, 5], [25, 18], [25, 31], [16, 36], [16, 18], [4, 5]], true);
      return;
    }
    // #endif

    const size = (Number(uni.getSystemInfoSync().windowWidth || 750) / 750) * 40;
    const context = uni.createCanvasContext('dataSectorFilterIcon', instance?.proxy);
    context.scale(size / 40, size / 40);
    setStroke(context, '#0b2142', 2.7);
    line(context, [[4, 5], [36, 5], [25, 18], [25, 31], [16, 36], [16, 18], [4, 5]], true);
    context.draw?.();
  };

  const drawSectorIcons = () => {
    nextTick(() => {
      if (iconsDisposed) return;
      fixture.value.sectors.forEach(drawSectorIcon);
      drawFilterIcon();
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
    keyword.value = normalizeIndicatorKeyword(options.keyword);
    prototypeVisual.value = options.prototypeVisual === '1';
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
