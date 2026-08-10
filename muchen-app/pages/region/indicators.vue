<template>
  <s-layout navbar="none" :tabbar="''" :bgStyle="pageBackground">
    <view v-if="isSectorPrototypeCanvas" class="sector-prototype-canvas">
      <image
        class="sector-prototype-canvas__image"
        src="/static/region/data-by-sector-prototype-02.png"
        mode="scaleToFill"
        aria-hidden="true"
      />
      <view
        class="sector-prototype-hit sector-prototype-hit--back"
        aria-label="返回"
        role="button"
        tabindex="0"
        @tap="goBack"
        @keydown.enter.prevent="goBack"
        @keydown.space.prevent="goBack"
      ><text class="sector-prototype-copy">返回</text></view>
      <view
        class="sector-prototype-hit sector-prototype-hit--filter"
        aria-label="筛选全部数据"
        role="button"
        tabindex="0"
        @tap="showFilterFeedback"
        @keydown.enter.prevent="showFilterFeedback"
        @keydown.space.prevent="showFilterFeedback"
      ><text class="sector-prototype-copy">筛选全部数据</text></view>
      <view class="sector-prototype-search" role="search">
        <input
          v-model="keyword"
          :class="['sector-prototype-search__input', { 'is-editing': searchEditing || keyword }]"
          type="text"
          role="searchbox"
          aria-label="搜索指标、板块或部门"
          :placeholder="fixture.header.searchPlaceholder"
          confirm-type="search"
          @focus="searchEditing = true"
          @blur="searchEditing = Boolean(keyword)"
          @confirm="submitSearch"
          @keydown.enter.prevent="submitSearch"
        />
        <view
          class="sector-prototype-hit sector-prototype-hit--search"
          aria-label="搜索"
          role="button"
          tabindex="0"
          @tap="submitSearch"
          @keydown.enter.prevent="submitSearch"
          @keydown.space.prevent="submitSearch"
        ><text class="sector-prototype-copy">搜索</text></view>
      </view>
      <view
        v-for="tab in fixture.tabs"
        :key="tab.key"
        :class="['sector-prototype-hit', 'sector-prototype-hit--tab', `sector-prototype-hit--${tab.key}`]"
        :aria-label="`切换到${tab.label}`"
        :aria-pressed="currentTab === tab.key"
        role="button"
        tabindex="0"
        @tap="selectTab(tab.key)"
        @keydown.enter.prevent="selectTab(tab.key)"
        @keydown.space.prevent="selectTab(tab.key)"
      ><text class="sector-prototype-copy">{{ tab.label }}</text></view>
      <view class="sector-prototype-copy sector-prototype-copy--heading">
        <text>全部数据</text>
        <text>23个专题 · 281条责任项</text>
        <text>主题板块</text>
        <text>共8个一级板块</text>
      </view>
      <view class="sector-prototype-screenreader" role="region" aria-label="全部数据主题板块">
        <text>全部数据，23个专题，281条责任项。主题板块，共8个一级板块。</text>
      </view>
      <view
        v-for="(sector, index) in fixture.sectors"
        :key="sector.id"
        :class="['data-sector-card', 'sector-prototype-hit', `sector-prototype-hit--card-${index + 1}`]"
        :aria-label="`查看${sector.name}板块详情`"
        :aria-describedby="`sector-prototype-description-${sector.id}`"
        role="button"
        tabindex="0"
        @tap="openSector(sector)"
        @keydown.enter.prevent="openSector(sector)"
        @keydown.space.prevent="openSector(sector)"
      >
        <text class="sector-prototype-copy">{{ sector.name }}</text>
        <text :id="`sector-prototype-description-${sector.id}`" class="sector-prototype-screenreader">
          {{ sector.description }}，{{ sector.count }}条责任项
        </text>
      </view>
    </view>
    <view v-else-if="isSearchResultsPrototypeCanvas" class="search-results-prototype-canvas">
      <image
        class="search-results-prototype-canvas__image"
        src="/static/region/data-search-results-prototype-03.png"
        mode="scaleToFill"
        aria-hidden="true"
      />
      <view
        class="sector-prototype-hit sector-prototype-hit--back"
        aria-label="返回"
        role="button"
        tabindex="0"
        @tap="goBack"
        @keydown.enter.prevent="goBack"
        @keydown.space.prevent="goBack"
      ><text class="sector-prototype-copy">返回</text></view>
      <view
        class="sector-prototype-hit sector-prototype-hit--filter"
        aria-label="筛选全部数据"
        role="button"
        tabindex="0"
        @tap="showFilterFeedback"
        @keydown.enter.prevent="showFilterFeedback"
        @keydown.space.prevent="showFilterFeedback"
      ><text class="sector-prototype-copy">筛选全部数据</text></view>
      <view class="sector-prototype-search" role="search">
        <input
          v-model="keyword"
          :class="['sector-prototype-search__input', { 'is-editing': searchEditing }]"
          type="text"
          role="searchbox"
          aria-label="搜索指标、板块或部门"
          :placeholder="fixture.header.searchPlaceholder"
          confirm-type="search"
          @focus="searchEditing = true"
          @blur="searchEditing = Boolean(keyword)"
          @confirm="submitSearch"
          @keydown.enter.prevent="submitSearch"
        />
        <view
          class="sector-prototype-hit sector-prototype-hit--clear"
          aria-label="清空搜索关键词"
          role="button"
          tabindex="0"
          @tap="clearSearch"
          @keydown.enter.prevent="clearSearch"
          @keydown.space.prevent="clearSearch"
        ><text class="sector-prototype-copy">清空搜索关键词</text></view>
      </view>
      <view
        v-for="tab in fixture.tabs"
        :key="tab.key"
        :class="['sector-prototype-hit', 'sector-prototype-hit--tab', `sector-prototype-hit--${tab.key}`]"
        :aria-label="`切换到${tab.label}`"
        :aria-pressed="currentTab === tab.key"
        role="button"
        tabindex="0"
        @tap="selectTab(tab.key)"
        @keydown.enter.prevent="selectTab(tab.key)"
        @keydown.space.prevent="selectTab(tab.key)"
      ><text class="sector-prototype-copy">{{ tab.label }}</text></view>
      <view class="sector-prototype-screenreader" role="region" aria-label="全部数据搜索结果">
        <text>全部数据，搜索结果，找到4项。与“经济”相关。</text>
      </view>
      <view
        v-for="(result, index) in fixture.results"
        :key="result.id"
        :class="['data-search-result', 'sector-prototype-hit', 'search-results-prototype-hit--result', `search-results-prototype-hit--result-${index + 1}`]"
        :aria-label="`查看${result.title}搜索结果`"
        :aria-describedby="`search-results-prototype-description-${result.id}`"
        role="button"
        tabindex="0"
        @tap="openSearchResult(result)"
        @keydown.enter.prevent="openSearchResult(result)"
        @keydown.space.prevent="openSearchResult(result)"
      >
        <text class="sector-prototype-copy">{{ result.title }}</text>
        <text :id="`search-results-prototype-description-${result.id}`" class="sector-prototype-screenreader">
          {{ result.meta }}，{{ result.update }}
        </text>
      </view>
    </view>
    <view v-else-if="isSearchEmptyPrototypeCanvas" class="search-empty-prototype-canvas">
      <image
        class="search-empty-prototype-canvas__image"
        src="/static/region/data-search-empty-prototype-04.png"
        mode="scaleToFill"
        aria-hidden="true"
      />
      <view
        class="sector-prototype-hit sector-prototype-hit--back"
        aria-label="返回"
        role="button"
        tabindex="0"
        @tap="goBack"
        @keydown.enter.prevent="goBack"
        @keydown.space.prevent="goBack"
      ><text class="sector-prototype-copy">返回</text></view>
      <view
        class="sector-prototype-hit sector-prototype-hit--filter"
        aria-label="筛选全部数据"
        role="button"
        tabindex="0"
        @tap="showFilterFeedback"
        @keydown.enter.prevent="showFilterFeedback"
        @keydown.space.prevent="showFilterFeedback"
      ><text class="sector-prototype-copy">筛选全部数据</text></view>
      <view class="sector-prototype-search" role="search">
        <input
          v-model="keyword"
          :class="['sector-prototype-search__input', { 'is-editing': searchEditing }]"
          type="text"
          role="searchbox"
          aria-label="搜索指标、板块或部门"
          :placeholder="fixture.header.searchPlaceholder"
          confirm-type="search"
          @focus="searchEditing = true"
          @blur="searchEditing = Boolean(keyword)"
          @confirm="submitSearch"
          @keydown.enter.prevent="submitSearch"
        />
        <view
          class="sector-prototype-hit sector-prototype-hit--clear"
          aria-label="清空搜索关键词"
          role="button"
          tabindex="0"
          @tap="clearSearch"
          @keydown.enter.prevent="clearSearch"
          @keydown.space.prevent="clearSearch"
        ><text class="sector-prototype-copy">清空搜索关键词</text></view>
      </view>
      <view
        v-for="tab in fixture.tabs"
        :key="tab.key"
        :class="['sector-prototype-hit', 'sector-prototype-hit--tab', `sector-prototype-hit--${tab.key}`]"
        :aria-label="`切换到${tab.label}`"
        :aria-pressed="currentTab === tab.key"
        role="button"
        tabindex="0"
        @tap="selectTab(tab.key)"
        @keydown.enter.prevent="selectTab(tab.key)"
        @keydown.space.prevent="selectTab(tab.key)"
      ><text class="sector-prototype-copy">{{ tab.label }}</text></view>
      <view class="sector-prototype-screenreader" role="region" aria-label="全部数据搜索空状态">
        <text>全部数据，未找到相关数据。请尝试其他指标、板块或部门名称。</text>
      </view>
      <view
        class="sector-prototype-hit search-empty-prototype-hit--clear-action"
        aria-label="清空搜索"
        role="button"
        tabindex="0"
        @tap="clearSearch"
        @keydown.enter.prevent="clearSearch"
        @keydown.space.prevent="clearSearch"
      ><text class="sector-prototype-copy">清空搜索</text></view>
    </view>
    <IndicatorDepartmentPrototypeCanvas
      v-else-if="isDepartmentPrototypeCanvas"
      :fixture="fixture"
      :keyword="keyword"
      :is-search-editing="searchEditing"
      @back="goBack"
      @filter="showFilterFeedback"
      @update:keyword="keyword = $event"
      @focus-search="searchEditing = true"
      @blur-search="searchEditing = Boolean(keyword)"
      @submit-search="submitSearch"
      @select-tab="selectTab"
      @open-department="openDepartment"
    />

    <view v-else class="data-sector-page">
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
  import { computed, getCurrentInstance, nextTick, onMounted, ref } from 'vue';
  import { onLoad, onResize, onUnload } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import {
    createIndicatorsFixture,
    decodeIndicatorRouteKeyword,
    encodeIndicatorRouteKeyword,
    normalizeIndicatorKeyword,
    readIndicatorOption,
  } from '@/region/mock/indicators';
  import IndicatorDepartmentPrototypeCanvas from '@/region/components/indicator-department-prototype-canvas.vue';
  import IndicatorDepartmentList from '@/region/components/indicator-department-list.vue';
  import IndicatorSearchEmpty from '@/region/components/indicator-search-empty.vue';
  import { drawIndicatorIcons } from '@/region/shared/indicator-canvas';
  import { loadIndicatorFixture } from '@/region/shared/indicator-live';
  uni.hideTabBar({ fail: () => {} });
  const pageBackground = Object.freeze({ backgroundColor: '#f5f8fc' });
  const fixture = ref(createIndicatorsFixture());
  const keyword = ref('');
  const currentTab = ref('sector');
  const prototypeVisual = ref(false);
  const searchEditing = ref(false);
  const isSectorPrototypeCanvas = computed(() => fixture.value.scene === 'sector');
  const isSearchResultsPrototypeCanvas = computed(() => fixture.value.scene === 'search-results');
  const isSearchEmptyPrototypeCanvas = computed(() => fixture.value.scene === 'search-empty');
  const isDepartmentPrototypeCanvas = computed(() => fixture.value.scene === 'department');
  const isIndicatorPrototypeCanvas = computed(
    () => isSectorPrototypeCanvas.value
      || isSearchResultsPrototypeCanvas.value
      || isSearchEmptyPrototypeCanvas.value
      || isDepartmentPrototypeCanvas.value,
  );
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
    if (isIndicatorPrototypeCanvas.value) return;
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
    searchEditing.value = false;
    prototypeVisual.value = readIndicatorOption(options, 'prototypeVisual') === '1';
    void loadIndicatorFixture(options).then((result) => {
      if (iconsDisposed) return;
      fixture.value = result.fixture;
      if (result.error && result.isDemo) uni.showToast({ title: result.error.message, icon: 'none' });
      scheduleIconRedraw();
    });
  });
  onMounted(drawSectorIcons);
  onResize(scheduleIconRedraw);
  onUnload(disposeIcons);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/palette.scss'; .sector-prototype-canvas,
  .search-results-prototype-canvas,
  .search-empty-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1845;
    background: region-canvas;
  }

  .sector-prototype-canvas__image,
  .search-results-prototype-canvas__image,
  .search-empty-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 216.2954vw;
  }

  .sector-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .sector-prototype-hit:focus-visible {
    outline: 3rpx solid region-primary;
    outline-offset: -3rpx;
  }

  .sector-prototype-copy {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
    white-space: nowrap;
  }

  .sector-prototype-copy--heading {
    top: 1px;
    left: 1px;
  }

  .sector-prototype-screenreader {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }

  .sector-prototype-hit--back {
    top: 1.1%;
    left: 2.2%;
    width: 15%;
    height: 6%;
  }

  .sector-prototype-hit--filter {
    top: 1.1%;
    right: 2.2%;
    width: 15%;
    height: 6%;
  }

  .sector-prototype-search {
    position: absolute;
    z-index: 1;
    top: 8.9%;
    left: 3.2%;
    width: 93.6%;
    height: 4.9%;
  }

  .sector-prototype-search__input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    border: 0;
    padding: 0;
    opacity: 0;
  }

  .sector-prototype-search__input.is-editing {
    z-index: 1;
    width: 83%;
    padding: 0 26rpx;
    border: 0;
    border-radius: 20rpx 0 0 20rpx;
    background: #ffffff;
    color: #102443;
    font-size: 27rpx;
    line-height: 1;
    opacity: 1;
  }

  .sector-prototype-hit--search {
    right: 0;
    width: 17%;
    height: 100%;
  }

  .sector-prototype-hit--clear {
    z-index: 2;
    top: 0;
    right: 0;
    width: 16%;
    height: 100%;
  }

  .sector-prototype-hit--tab {
    top: 15.35%;
    width: 46.5%;
    height: 4.25%;
  }

  .sector-prototype-hit--sector {
    left: 3.4%;
  }

  .sector-prototype-hit--department {
    right: 3.4%;
  }

  .sector-prototype-canvas .data-sector-card {
    min-height: 0;
    border: 0;
    border-radius: 0;
    padding: 0;
    background: transparent;
    box-shadow: none;
  }

  .sector-prototype-hit--card-1,
  .sector-prototype-hit--card-2 {
    top: 25.75%;
    width: 45.3%;
    height: 11.1%;
  }

  .sector-prototype-hit--card-1,
  .sector-prototype-hit--card-3,
  .sector-prototype-hit--card-5,
  .sector-prototype-hit--card-7 {
    left: 3.3%;
  }

  .sector-prototype-hit--card-2,
  .sector-prototype-hit--card-4,
  .sector-prototype-hit--card-6,
  .sector-prototype-hit--card-8 {
    right: 3.3%;
  }

  .sector-prototype-hit--card-3,
  .sector-prototype-hit--card-4 {
    top: 37.95%;
    width: 45.3%;
    height: 10.25%;
  }

  .sector-prototype-hit--card-5,
  .sector-prototype-hit--card-6 {
    top: 49.35%;
    width: 45.3%;
    height: 10.9%;
  }

  .sector-prototype-hit--card-7,
  .sector-prototype-hit--card-8 {
    top: 61.55%;
    width: 45.3%;
    height: 10.9%;
  }

  .search-results-prototype-hit--result {
    left: 3.3%;
    width: 93.4%;
  }

  .search-results-prototype-hit--result-1 {
    top: 32.25%;
    height: 8.55%;
  }

  .search-results-prototype-hit--result-2 {
    top: 40.8%;
    height: 8.5%;
  }

  .search-results-prototype-hit--result-3 {
    top: 49.3%;
    height: 8.65%;
  }

  .search-results-prototype-hit--result-4 {
    top: 57.95%;
    height: 8.6%;
  }

  .search-empty-prototype-hit--clear-action {
    top: 58.4%;
    left: 35.6%;
    width: 28.8%;
    height: 5.5%;
  }

  .data-sector-page {
    min-height: 100vh;
    box-sizing: border-box;
    background: region-canvas;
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
    background: region-primary;
    flex: none;
  }

  .data-sector-tabs {
    display: grid;
    height: 76rpx;
    box-sizing: border-box;
    margin-top: 24rpx;
    border-radius: 19rpx;
    padding: 6rpx;
    background: region-tint;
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
    background: region-primary;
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
    color: region-primary;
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

  .search-results-prototype-canvas .data-search-result {
    position: absolute;
    display: block;
    min-height: 0;
    border: 0;
    padding: 0;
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
