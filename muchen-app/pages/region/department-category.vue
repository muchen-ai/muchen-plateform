<template>
  <s-layout navbar="none" :tabbar="''" :bgStyle="pageBackground">
    <department-category-prototype-canvas
      v-if="isPrototypeCanvas"
      :fixture="fixture"
      @back="goBack"
      @select-filter="selectFilter"
      @open-indicator="openIndicator"
    />

    <view v-else class="department-category-page">
      <view class="department-category-header">
        <view
          class="department-category-header__back"
          role="button"
          tabindex="0"
          aria-label="返回"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrow-left" size="46" color="#10223f" />
        </view>
        <view class="department-category-header__copy">
          <text class="department-category-header__title">{{ fixture.header.title }}</text>
          <text class="department-category-header__subtitle">{{ fixture.header.subtitle }}</text>
        </view>
        <view class="department-category-header__badge">{{ fixture.header.badge }}</view>
      </view>

      <view class="department-category-content">
        <view class="department-category-completeness">
          <view class="department-category-completeness__copy">
            <text class="department-category-completeness__label">
              {{ fixture.completeness.label }}
            </text>
            <text class="department-category-completeness__value">
              {{ fixture.completeness.value }}
            </text>
            <text class="department-category-completeness__note">
              {{ fixture.completeness.note }}
            </text>
          </view>
          <text
            class="department-category-completeness__icon cicon-grid"
            aria-hidden="true"
          ></text>
        </view>

        <view class="department-category-filters" aria-label="指标周期筛选">
          <view
            v-for="filter in fixture.filters"
            :key="filter.key"
            :class="['department-category-filter', { 'is-active': currentFilter === filter.key }]"
            role="button"
            tabindex="0"
            :aria-label="`筛选${filter.label}指标`"
            :aria-description="`目录共${filter.catalogCount}项，当前列表为指标预览`"
            :aria-pressed="currentFilter === filter.key"
            @tap="selectFilter(filter.key)"
            @keydown.enter.prevent="selectFilter(filter.key)"
            @keydown.space.prevent="selectFilter(filter.key)"
          >
            <text>{{ filter.label }}</text>
            <text>{{ filter.catalogCount }}</text>
          </view>
        </view>

        <view class="department-category-indicators" aria-label="指标预览">
          <view
            v-for="item in visibleIndicators"
            :key="item.code"
            class="department-category-indicator"
            role="button"
            tabindex="0"
            :aria-label="`查看${item.name}`"
            @tap="openIndicator(item)"
            @keydown.enter.prevent="openIndicator(item)"
            @keydown.space.prevent="openIndicator(item)"
          >
            <view class="department-category-indicator__copy">
              <text class="department-category-indicator__name">{{ item.name }}</text>
              <text class="department-category-indicator__meta">{{ item.meta }}</text>
            </view>
            <view class="department-category-indicator__metric">
              <text class="department-category-indicator__value">{{ item.value }}</text>
              <text
                :class="[
                  'department-category-indicator__change',
                  { 'is-negative': item.change.startsWith('-') },
                ]"
              >
                {{ item.change }}
              </text>
            </view>
            <view :class="['department-category-indicator__status', `is-${item.statusTone}`]">
              {{ item.status }}
            </view>
            <uni-icons type="right" size="28" color="#10223f" />
          </view>
        </view>

        <view class="department-category-rule">
          <text class="department-category-rule__icon cicon-time-o" aria-hidden="true"></text>
          <view class="department-category-rule__copy">
            <text class="department-category-rule__title">{{ fixture.rule.title }}</text>
            <text class="department-category-rule__description">
              {{ fixture.rule.description }}
            </text>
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
  import { createDepartmentCategoryFixture } from '@/region/mock/department-category';
  import DepartmentCategoryPrototypeCanvas from '@/region/components/department-category-prototype-canvas.vue';

  uni.hideTabBar({ fail: () => {} });

  const pageBackground = Object.freeze({ backgroundColor: '#f8f9fc' });
  const fixture = ref(createDepartmentCategoryFixture());
  const prototypeVisual = ref(false);
  const prototypeScene = ref('macroeconomy');
  const isPrototypeCanvas = computed(
    () =>
      prototypeVisual.value &&
      prototypeScene.value === 'macroeconomy' &&
      currentFilter.value === 'all',
  );
  const currentFilter = ref(fixture.value.initialFilter);
  const visibleIndicators = computed(() =>
    currentFilter.value === 'all'
      ? fixture.value.indicators
      : fixture.value.indicators.filter((indicator) => indicator.frequency === currentFilter.value),
  );

  const goBack = () => sheep.$router.back();

  const selectFilter = (filterKey) => {
    const isKnownFilter = fixture.value.filters.some((filter) => filter.key === filterKey);
    if (isKnownFilter) currentFilter.value = filterKey;
  };

  const openIndicator = (item) => {
    uni.showToast({ title: `${item.name}为演示指标`, icon: 'none' });
  };

  onLoad((options = {}) => {
    const nextFixture = createDepartmentCategoryFixture(options);
    fixture.value = nextFixture;
    currentFilter.value = nextFixture.initialFilter;
    prototypeVisual.value = options.prototypeVisual === '1';
    prototypeScene.value = options.prototypeScene || 'macroeconomy';
  });
</script>

<style lang="scss" scoped>
  .department-category-page {
    min-height: 100vh;
    box-sizing: border-box;
    background: #f8f9fc;
    color: #10223f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .department-category-header {
    position: relative;
    display: flex;
    height: 118rpx;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    border-bottom: 2rpx solid #e5e9ef;
    background: #ffffff;
  }

  .department-category-header__back {
    position: absolute;
    left: 35rpx;
    top: 33rpx;
    display: flex;
    width: 48rpx;
    height: 48rpx;
    align-items: center;
    justify-content: center;
    translate: -4px 2px;
  }

  .department-category-header__back :deep(.uni-icons) {
    font-size: 55px !important;
  }

  .department-category-header__copy {
    position: absolute;
    left: 45.45%;
    display: flex;
    align-items: center;
    flex-direction: column;
    transform: translateX(-50%);
  }

  .department-category-header__title {
    font-size: 36.8px;
    font-weight: 600;
    line-height: 45rpx;
  }

  .department-category-header__subtitle {
    color: #7c8089;
    font-size: 22px;
    line-height: 28rpx;
    transform: scaleX(0.92);
  }

  .department-category-header__badge {
    position: absolute;
    right: 25px;
    top: 45.5px;
    min-width: 78.5px;
    box-sizing: border-box;
    border: 2rpx solid #c9d9f8;
    border-radius: 24rpx;
    padding: 6.8px 15.9px;
    background: #f2f6ff;
    color: #2366df;
    font-size: 19.5px;
    font-weight: 600;
    line-height: 22rpx;
    text-align: center;
  }

  .department-category-content {
    box-sizing: border-box;
    padding: 27rpx 23rpx 64rpx;
  }

  .department-category-completeness {
    display: flex;
    height: 190rpx;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    overflow: hidden;
    border-radius: 23rpx;
    padding: 0 41rpx 0 33rpx;
    background: linear-gradient(135deg, #081c63 0%, #1a3e9f 58%, #2a61dc 100%);
    color: #ffffff;
  }

  .department-category-completeness__copy {
    display: flex;
    flex-direction: column;
  }

  .department-category-completeness__label {
    color: rgba(255, 255, 255, 0.86);
    font-size: 19.8px;
    line-height: 28rpx;
    transform: translateY(8px);
  }

  .department-category-completeness__value {
    margin-top: 4rpx;
    font-size: 54.4px;
    font-weight: 600;
    line-height: 54rpx;
    letter-spacing: 1rpx;
    transform: translateY(4px);
  }

  .department-category-completeness__note {
    margin-top: 6rpx;
    color: rgba(226, 235, 254, 0.64);
    font-size: 17.6px;
    line-height: 24rpx;
    transform: translateY(-6px);
  }

  .department-category-completeness__icon {
    color: #6ad7e5;
    font-size: 113px;
    line-height: 1;
    transform: translate(3.5px, 0.5px) scaleX(1.04);
  }

  .department-category-filters {
    display: flex;
    align-items: center;
    gap: 14rpx;
    margin-top: 24rpx;
  }

  .department-category-filter {
    display: flex;
    width: 96rpx;
    height: 57rpx;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    gap: 7rpx;
    border: 2rpx solid #e1e6ed;
    border-radius: 29rpx;
    background: #fbfcfe;
    color: #858b95;
    font-size: 20px;
    line-height: 1;
  }

  .department-category-filter:first-child {
    width: 104rpx;
  }

  .department-category-filter.is-active {
    border-color: #246bf2;
    background: #f5f8ff;
    color: #2465d9;
    font-weight: 600;
  }

  .department-category-indicators {
    display: block;
    overflow: hidden;
    margin-top: 25rpx;
    border: 2rpx solid #dfe5ed;
    border-radius: 22rpx;
    background: #ffffff;
    box-shadow: 0 7rpx 20rpx rgba(42, 69, 108, 0.04);
  }

  .department-category-indicator {
    display: grid;
    height: 138.75px;
    align-items: center;
    box-sizing: border-box;
    border-bottom: 2rpx solid #e2e7ed;
    padding: 0 21rpx 0 23.9px;
    grid-template-columns: minmax(0, 1fr) 159rpx 74rpx 34rpx;
  }

  .department-category-indicator:last-child {
    border-bottom: 0;
  }

  .department-category-indicator__copy,
  .department-category-indicator__metric {
    display: flex;
    min-width: 0;
    flex-direction: column;
  }

  .department-category-indicator__copy {
    transform: translateY(6.82px);
    translate: 0 -2px;
  }

  .department-category-indicator__name {
    overflow: hidden;
    color: #13223d;
    font-size: 21.72px;
    font-weight: 600;
    line-height: normal;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .department-category-indicator__meta {
    margin-top: 6rpx;
    color: #858a93;
    font-size: 17.5px;
    line-height: normal;
  }

  .department-category-indicator__metric {
    align-items: flex-end;
    padding-right: 13.75px;
    transform: translateY(4.75px);
  }

  .department-category-indicator__value {
    color: #11213e;
    font-size: 30px;
    font-weight: 700;
    line-height: 31rpx;
    letter-spacing: 0.5rpx;
  }

  .department-category-indicator__change {
    margin-top: 2rpx;
    color: #4bae91;
    font-size: 16px;
    line-height: 21rpx;
  }

  .department-category-indicator__change.is-negative {
    color: #e76b68;
  }

  .department-category-indicator__status {
    min-width: 74px;
    box-sizing: border-box;
    justify-self: center;
    border: 2rpx solid #c9e8df;
    border-radius: 23rpx;
    padding: 8px 11rpx;
    background: #f2fbf8;
    color: #43917f;
    font-size: 17px;
    font-weight: 600;
    line-height: 20rpx;
    text-align: center;
    white-space: nowrap;
    transform: translateX(-1.5px);
  }

  .department-category-indicator__status.is-warning {
    border-color: #f1cfce;
    background: #fff5f4;
    color: #de6260;
  }

  .department-category-indicator__status.is-attention {
    border-color: #efd6c5;
    background: #fff9f3;
    color: #c97742;
  }

  .department-category-indicator > :deep(.uni-icons) {
    font-size: 27px !important;
    transform: translateX(9px);
  }

  .department-category-rule {
    display: grid;
    min-height: 112rpx;
    align-items: center;
    box-sizing: border-box;
    margin-top: 26.15px;
    border: 2rpx solid #dbe5f3;
    border-radius: 17rpx;
    padding: 20rpx 24rpx;
    background: #f1f6fd;
    grid-template-columns: 43rpx minmax(0, 1fr);
  }

  .department-category-rule__icon {
    align-self: start;
    color: #1b5db9;
    font-size: 36px;
    line-height: 1;
    transform: translate(-2px, 2px);
  }

  .department-category-rule__copy {
    display: flex;
    min-width: 0;
    flex-direction: column;
    transform: translate(4px, 2px);
  }

  .department-category-rule__title {
    color: #2057ad;
    font-size: 21.75px;
    font-weight: 600;
    line-height: 27rpx;
  }

  .department-category-rule__description {
    margin-top: 9rpx;
    color: #62728a;
    font-size: 17.4px;
    line-height: 25rpx;
  }

  .department-category-header__back:focus-visible,
  .department-category-filter:focus-visible,
  .department-category-indicator:focus-visible {
    outline: 4rpx solid rgba(63, 128, 246, 0.7);
    outline-offset: 3rpx;
  }
</style>
