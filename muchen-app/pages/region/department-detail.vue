<template>
  <s-layout navbar="none" :tabbar="detailTabbar" :bgStyle="pageBackground">
    <department-detail-prototype-canvas v-if="isPrototypeCanvas" :fixture="fixture" @back="goBack" @subscribe="subscribeUpdates" @open-category="openCategory" @open-update="openUpdate" />

    <view v-else-if="department" class="department-detail-page">
      <view class="department-header">
        <view
          class="department-header__back"
          role="button"
          tabindex="0"
          aria-label="返回"
          @tap="goBack"
          @keydown.enter="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrow-left" size="46" color="#11243f" />
        </view>
        <view class="department-header__copy">
          <text class="department-header__title">{{ fixture.header.title }}</text>
          <text class="department-header__subtitle">{{ fixture.header.subtitle }}</text>
        </view>
        <view class="department-header__rate">{{ fixture.header.timeliness }}</view>
      </view>
      <view class="department-content">
        <view class="department-profile">
          <view class="department-profile__icon">
            <text class="department-profile__glyph cicon-building-o"></text>
          </view>
          <view class="department-profile__copy">
            <text class="department-profile__name">{{ fixture.profile.name }}</text>
            <text class="department-profile__count">
              {{ fixture.profile.responsibilityCount }}条责任项
            </text>
            <text class="department-profile__updated">
              最近更新：{{ fixture.profile.updatedAt }}
            </text>
          </view>
          <view
            class="department-profile__subscribe"
            role="button"
            tabindex="0"
            aria-label="订阅更新"
            @tap="subscribeUpdates"
            @keydown.enter="subscribeUpdates"
            @keydown.space.prevent="subscribeUpdates"
          >
            <uni-icons type="notification" size="37" color="#ffffff" />
            <text>订阅更新</text>
          </view>
          <view class="department-profile__progress">
            <su-progress
              :percentage="96"
              :stroke-width="1"
              :no-data="true"
              bg-color="rgba(255,255,255,0.18)"
              in-bg-color="#75a4ff"
            />
          </view>
        </view>
        <uni-card
          class="department-summary-card"
          margin="0"
          padding="0"
          :is-shadow="false"
        >
          <view class="department-summary">
            <view
              v-for="(item, index) in fixture.summary"
              :key="item.label"
              :class="['department-summary__item', { 'is-divided': index > 0 }]"
            >
              <text class="department-summary__label">{{ item.label }}</text>
              <text :class="['department-summary__value', `is-${item.tone}`]">
                {{ item.value }}
              </text>
              <text class="department-summary__note">{{ item.note }}</text>
            </view>
          </view>
        </uni-card>
        <view class="department-section-heading">
          <view class="department-section-heading__accent"></view>
          <text>子分类</text>
        </view>
        <view class="department-categories">
          <view
            v-for="item in fixture.categories"
            :key="item.key"
            class="department-category"
            role="button"
            tabindex="0"
            :aria-label="`查看${item.name}`"
            @tap="openCategory(item)"
            @keydown.enter="openCategory(item)"
            @keydown.space.prevent="openCategory(item)"
          >
            <text
              v-if="item.icon.startsWith('cicon-')"
              :class="['department-category__glyph', item.icon]"
            ></text>
            <uni-icons
              v-else
              :type="item.icon"
              :size="item.iconSize || 42"
              color="#2868ec"
            />
            <text class="department-category__name">{{ item.name }}</text>
            <text class="department-category__count">{{ item.count }}项</text>
            <uni-icons type="right" size="23" color="#1769e8" />
          </view>
        </view>
        <view class="department-section-heading department-updates-heading">
          <view class="department-section-heading__accent"></view>
          <text>最近更新</text>
          <text class="department-section-heading__meta">更新时间从近到远</text>
        </view>
        <uni-list class="department-updates" :border="false">
          <view
            v-for="item in fixture.updates"
            :key="item.code"
            class="department-update"
            role="button"
            tabindex="0"
            :aria-label="`查看${item.name}`"
            @tap="openUpdate(item)"
            @keydown.enter="openUpdate(item)"
            @keydown.space.prevent="openUpdate(item)"
          >
            <view class="department-update__copy">
              <text class="department-update__name">{{ item.name }}</text>
              <text class="department-update__meta">{{ item.meta }}</text>
            </view>
            <view class="department-update__metric">
              <text class="department-update__value">{{ item.value }}</text>
              <text
                :class="[
                  'department-update__change',
                  { 'is-negative': item.change.startsWith('-') },
                ]"
              >
                {{ item.change }}
              </text>
            </view>
            <view :class="['department-update__status', `is-${item.statusTone}`]">
              {{ item.status }}
            </view>
            <uni-icons type="right" size="19" color="#10233f" />
          </view>
        </uni-list>

        <uni-card
          class="department-contact-card"
          margin="0"
          padding="0"
          :is-shadow="false"
        >
          <view class="department-contact">
            <view class="department-contact__item">
              <uni-icons type="person" size="38" color="#2868ec" />
              <view>
                <text class="department-contact__label">数据联络员</text>
                <text class="department-contact__value">{{ fixture.contact.name }}</text>
              </view>
            </view>
            <view class="department-contact__item department-contact__item--deadline">
              <uni-icons type="calendar" size="42" color="#2868ec" />
              <view>
                <text class="department-contact__label">责任时限</text>
                <text class="department-contact__value">{{ fixture.contact.deadline }}</text>
              </view>
            </view>
          </view>
        </uni-card>
      </view>
    </view>

    <view v-else class="department-empty">
      <s-empty
        icon="/static/internet-empty.png"
        text="请先登录后查看部门详情"
        showAction
        actionText="登录"
        paddingTop="180"
        @clickAction="ensureLogin"
      />
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad, onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import {
    createStatisticsDepartmentFixture,
    readBoundedOwnString,
    safeDecodeRouteId,
  } from '@/region/mock/department-detail';
  import { isAuthorizationError } from '@/region/shared/view-state';
  import { loadDepartmentDetailFixture } from '@/region/shared/department-detail-live';
  import { resolveDepartmentDetail } from '@/region/shared/department-demo';
  import DepartmentDetailPrototypeCanvas from '@/region/components/department-detail-prototype-canvas.vue';
  const userStore = sheep.$store('user');
  const pageBackground = Object.freeze({ backgroundColor: '#f8f9fc' });
  const detailTabbar = '';
  const fixture = ref(createStatisticsDepartmentFixture());
  const department = ref(fixture.value);
  const prototypeScene = ref('statistics-bureau');
  const isPrototypeVisual = ref(false);
  const isPrototypeCanvas = computed(() => isPrototypeVisual.value && prototypeScene.value === 'statistics-bureau');
  const id = ref('demo-statistics');

  const clearProtectedData = () => {
    department.value = null;
  };

  const ensureLogin = () => {
    if (userStore.isLogin || isPrototypeVisual.value) return true;
    clearProtectedData();
    showAuthModal('accountLogin');
    return false;
  };

  const resolveLocalDepartment = (payload) => {
    if (id.value.startsWith('demo-') || (payload?.profile && payload?.updates)) return payload;
    return resolveDepartmentDetail(payload, id.value, '2026-06');
  };

  const loadDetail = () => {
    if (!ensureLogin()) {
      clearProtectedData();
      return;
    }
    try {
      department.value = resolveLocalDepartment(fixture.value);
    } catch (error) {
      if (isAuthorizationError(error)) {
        clearProtectedData();
        return;
      }
      department.value = fixture.value;
    }
  };

  const goBack = () => sheep.$router.back();
  const subscribeUpdates = () =>
    uni.showToast({ title: '已订阅市统计局更新', icon: 'none' });
  const openCategory = (item) =>
    uni.showToast({ title: `${item.name}包含${item.count}项责任指标`, icon: 'none' });
  const openUpdate = (item) =>
    uni.showToast({ title: `${item.name}为演示指标`, icon: 'none' });

  onLoad((options) => {
    prototypeScene.value = readBoundedOwnString(options, 'prototypeScene', 'statistics-bureau');
    isPrototypeVisual.value = readBoundedOwnString(options, 'prototypeVisual') === '1';
    id.value = safeDecodeRouteId(readBoundedOwnString(options, 'id', 'demo-statistics'));
    loadDetail();
    void loadDepartmentDetailFixture(options, fixture.value).then((result) => {
      fixture.value = result.fixture;
      department.value = result.fixture;
      if (result.error && result.isDemo && !isPrototypeVisual.value) uni.showToast({ title: result.error.message, icon: 'none' });
    });
  });
  onShow(() => {
    if (!isPrototypeVisual.value && !userStore.isLogin) {
      clearProtectedData();
      ensureLogin();
    }
  });
</script>
<style lang="scss" scoped>
  .department-detail-page {
    min-height: 100vh;
    background: #f8f9fc;
    color: #111c36;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .department-header {
    position: relative;
    display: flex;
    box-sizing: border-box;
    height: 118rpx;
    align-items: center;
    justify-content: center;
    border-bottom: 1rpx solid #dfe5ee;
    background: #ffffff;
  }

  .department-header__back {
    position: absolute;
    left: 35rpx;
    top: 33rpx;
    display: flex;
    width: 48rpx;
    height: 48rpx;
    align-items: center;
    justify-content: center;
    translate: -5px 2px;
  }

  .department-header__copy {
    position: absolute;
    left: 45.4%;
    display: flex;
    align-items: center;
    flex-direction: column;
    gap: 1rpx;
    transform: translateX(-50%);
    translate: 0 -1px;
  }

  .department-header__title {
    font-size: 32rpx;
    font-weight: 500;
    line-height: 47rpx;
  }

  .department-header__subtitle {
    color: #7d808a;
    font-size: 19rpx;
    line-height: 27rpx;
  }

  .department-header__rate {
    position: absolute;
    right: 22rpx;
    top: 40rpx;
    border: 1rpx solid #c9e8df;
    border-radius: 27rpx;
    padding: 8rpx 16rpx;
    background: #f1fbf7;
    color: #478c7d;
    font-size: 18rpx;
    font-weight: 400;
    translate: 0 -1px;
  }

  .department-content {
    box-sizing: border-box;
    padding: 27rpx 23rpx 56rpx;
  }

  .department-profile {
    position: relative;
    display: flex;
    box-sizing: border-box;
    height: 180rpx;
    align-items: center;
    overflow: hidden;
    border-radius: 24rpx;
    padding: 0 30rpx;
    background: linear-gradient(135deg, #091f5b 0%, #1d4498 50%, #2e66d6 100%);
    box-shadow: inset 0 -1px 0 #f0fcff;
    color: #ffffff;
  }

  .department-profile__icon {
    display: flex;
    width: 102rpx;
    height: 102rpx;
    flex: none;
    align-items: center;
    justify-content: center;
    border: 2rpx solid rgba(255, 255, 255, 0.38);
    border-radius: 20rpx;
    background: rgba(255, 255, 255, 0.08);
    translate: -2px -2px;
  }

  .department-profile__copy {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    margin-left: 21rpx;
    transform: translateY(-2rpx);
  }

  .department-profile__glyph {
    color: #ffffff;
    font-size: 80px;
    transform: scaleX(0.92);
    translate: 1px -1px;
  }

  .department-profile__name {
    color: rgba(255, 255, 255, 0.18);
    font-size: 19.12rpx;
    line-height: 30rpx;
    translate: -2px -1px;
  }

  .department-profile__count {
    margin-top: 3rpx;
    font-size: 41px;
    font-weight: 600;
    line-height: 51rpx;
    translate: 0 -1px;
  }

  .department-profile__updated {
    margin-top: 10rpx;
    color: rgba(255, 255, 255, 0.53);
    font-size: 15.68rpx;
    translate: -4px 2px;
  }

  .department-profile__subscribe {
    display: flex;
    box-sizing: border-box;
    width: 148rpx;
    height: 66rpx;
    flex: none;
    align-items: center;
    justify-content: center;
    gap: 9rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.35);
    border-radius: 12rpx;
    color: rgba(255, 255, 255, 0.9);
    font-size: 17.36rpx;
    font-weight: 600;
    translate: -1px 0;
  }

  .department-profile__progress {
    position: absolute;
    right: 24rpx;
    bottom: 0;
    left: 24rpx;
    height: 2rpx;
    overflow: hidden;
    opacity: 0.08;
  }

  .department-summary-card,
  .department-contact-card {
    display: block;
    margin: 24rpx 0 0 !important;
    border: 1.5rpx solid #dfe5ed;
    border-radius: 21rpx;
    background: #ffffff;
    box-shadow: 0 8rpx 20rpx rgba(39, 67, 110, 0.055);
  }

  .department-summary-card {
    width: calc(100% - 3px);
    translate: 1px -1px;
  }

  .department-summary-card :deep(.uni-card),
  .department-contact-card :deep(.uni-card) {
    overflow: hidden;
    margin: 0 !important;
    border: 0 !important;
    border-radius: inherit !important;
    padding: 0 !important;
    background: transparent !important;
  }

  .department-summary-card :deep(.uni-card__content),
  .department-contact-card :deep(.uni-card__content) {
    padding: 0 !important;
  }

  .department-summary {
    display: grid;
    height: 143rpx;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .department-summary__item {
    display: flex;
    min-width: 0;
    justify-content: center;
    flex-direction: column;
    padding: 0 13rpx;
    transform: translateY(-2rpx);
    translate: 2px -2px;
  }

  .department-summary__item.is-divided {
    border-left: 1.5rpx solid #dde4ed;
  }

  .department-summary__label {
    color: #737b88;
    font-size: 14.56rpx;
    translate: -1px 2px;
  }

  .department-summary__value {
    margin-top: 8rpx;
    color: #142b54;
    font-size: 37.56rpx;
    font-weight: 700;
    line-height: 43rpx;
    translate: 0 1px;
  }

  .department-summary__value.is-warning {
    color: #ec6b3f;
  }

  .department-summary__value.is-positive {
    color: #41ab91;
  }

  .department-summary__note {
    margin-top: 6rpx;
    color: #878b93;
    font-size: 13rpx;
    translate: 1px 1px;
  }

  .department-section-heading {
    display: flex;
    height: 95rpx;
    align-items: center;
    gap: 16rpx;
    font-size: 30rpx;
    font-weight: 500;
  }

  .department-section-heading > * {
    transform: translateY(4rpx);
  }

  .department-section-heading__accent {
    width: 6rpx;
    height: 38rpx;
    border-radius: 4rpx;
    background: #236cf4;
  }

  .department-section-heading__meta {
    margin-left: auto;
    color: #7e838c;
    font-size: 18.66rpx;
    font-weight: 400;
  }

  .department-categories {
    display: grid;
    width: calc(100% - 1px);
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 17rpx;
  }

  .department-category {
    display: grid;
    box-sizing: border-box;
    height: 109rpx;
    align-items: center;
    border: 1.5rpx solid #dce4ed;
    border-radius: 18rpx;
    padding: 0 22rpx 0 9rpx;
    background: #ffffff;
    grid-template-columns: 86rpx minmax(0, 1fr) auto 24rpx;
    box-shadow: 0 6rpx 17rpx rgba(32, 60, 97, 0.045);
  }

  .department-category__name {
    color: #151f36;
    font-size: 19rpx;
    font-weight: 600;
    translate: -1px -1px;
  }

  .department-category__glyph {
    color: #2868ec;
    font-size: 42rpx;
    justify-self: center;
  }

  .department-category__count {
    margin-right: 12rpx;
    color: #858993;
    font-size: 16rpx;
    translate: 1px 0;
  }

  .department-updates-heading {
    height: 94rpx;
    font-size: 34.5px;
    translate: -1px 2px;
  }

  .department-updates-heading > * {
    transform: translateY(1rpx);
  }

  .department-updates {
    display: block;
    overflow: hidden;
    border: 1.5rpx solid #dce4ed;
    border-radius: 21rpx;
    background: #ffffff;
    box-shadow: 0 8rpx 20rpx rgba(39, 67, 110, 0.05);
    translate: 0 1px;
  }

  .department-updates :deep(.uni-list) {
    background: transparent !important;
  }

  .department-update {
    display: grid;
    box-sizing: border-box;
    height: 122rpx;
    align-items: center;
    border-bottom: 2rpx solid #dfe5ed;
    padding: 0 22rpx;
    grid-template-columns: minmax(0, 1fr) 133rpx 94rpx 29rpx;
  }

  .department-update:first-child {
    height: 124rpx;
  }

  .department-update:nth-child(3) {
    height: 123rpx;
  }

  .department-update:last-child {
    border-bottom: 0;
  }

  .department-update__copy,
  .department-update__metric {
    display: flex;
    min-width: 0;
    flex-direction: column;
  }

  .department-update__copy,
  .department-update__metric {
    transform: translateY(6rpx);
  }

  .department-update__copy {
    translate: 0 -2px;
  }

  .department-update__metric {
    translate: 2px -2px;
  }

  .department-update__name {
    overflow: hidden;
    color: #172039;
    font-size: 19rpx;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .department-update__meta {
    margin-top: 7rpx;
    color: #85878f;
    font-size: 15.44rpx;
  }

  .department-update__metric {
    align-items: flex-end;
  }

  .department-update__value {
    color: #121d3b;
    font-size: 30.5px;
    font-weight: 700;
  }

  .department-update__change {
    margin-top: 3rpx;
    color: #4ab394;
    font-size: 15.56rpx;
  }

  .department-update__change.is-negative {
    color: #e66d63;
  }

  .department-update__status {
    justify-self: center;
    border: 1rpx solid #cae9df;
    border-radius: 22rpx;
    padding: 7rpx 12rpx;
    background: #f2fbf7;
    color: #4a9b85;
    font-size: 19.5px;
    font-weight: 600;
    white-space: nowrap;
    translate: 4px 0;
  }

  .department-update__status.is-warning {
    border-color: #f1d1d0;
    background: #fff6f5;
    color: #df5c5b;
  }

  .department-update__status.is-attention {
    border-color: #f1d6c4;
    background: #fff9f3;
    color: #d8753a;
  }

  .department-contact-card {
    margin-top: 25rpx !important;
    translate: 1px -1px;
  }

  .department-contact {
    display: grid;
    height: 89rpx;
    align-items: center;
    grid-template-columns: 0.92fr 1.4fr;
  }

  .department-contact__item {
    display: grid;
    min-width: 0;
    align-items: center;
    gap: 13rpx;
    padding-left: 13rpx;
    grid-template-columns: 43rpx minmax(0, 1fr);
  }

  .department-contact__item--deadline {
    border-left: 1.5rpx solid #e1e7ef;
  }

  .department-contact__item > view {
    display: flex;
    min-width: 0;
    flex-direction: column;
    translate: -2px -2px;
  }

  .department-contact__label {
    color: #858b96;
    font-size: 14rpx;
  }

  .department-contact__value {
    overflow: hidden;
    margin-top: 4rpx;
    color: #171f38;
    font-size: 17.56rpx;
    font-weight: 400;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .department-section-heading:not(.department-updates-heading) {
    font-size: 34px;
    translate: -1px -2px;
  }

  .department-updates-heading .department-section-heading__accent {
    translate: 1px -1px;
  }

  .department-updates-heading > text:not(.department-section-heading__meta) {
    font-weight: 400;
    translate: 0 1px;
  }

  .department-updates-heading .department-section-heading__meta {
    translate: -1px 0;
  }

  .department-profile__subscribe > :deep(.uni-icons) {
    translate: 3px 2px;
  }

  .department-category > :deep(.uni-icons:first-child) {
    translate: -3px 1px;
  }

  .department-category > :deep(.uni-icons:last-child) {
    translate: 5px -5px;
  }

  .department-update > :deep(.uni-icons) {
    translate: -8px -2px;
  }

  .department-contact__item > :deep(.uni-icons) {
    translate: 0 -2px;
  }

  .department-empty {
    min-height: 100vh;
    background: #f8f9fc;
  }
</style>
