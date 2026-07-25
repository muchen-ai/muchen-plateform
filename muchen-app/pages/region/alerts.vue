<template>
  <s-layout navbar="none" tabbar="/pages/region/alerts" :bgStyle="pageBackground">
    <region-topbar
      :period-value="regionStore.periodValue"
      @period-change="changePeriod"
      @notice="showNoticeHint"
    />
    <view class="region-page alerts-page">
      <view class="tabs-card region-card region-section">
        <su-tabs
          :list="tabs"
          :current="currentTab"
          :scrollable="false"
          line-color="#1769e8"
          @change="changeTab"
        />
      </view>

      <view v-if="loading && !records.length" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载风险预警" paddingTop="180" />
      </view>
      <s-empty
        v-else-if="!visibleRecords.length"
        icon="/static/data-empty.png"
        :text="errorMessage || '当前筛选条件下暂无风险预警'"
        paddingTop="180"
      />
      <template v-else>
        <view v-if="isDemoData" class="alert-demo-notice">
          <uni-icons type="info-filled" size="14" color="#1769e8" />
          <text
            ><text class="alert-demo-notice__strong">演示数据</text> · {{ fallbackNotice }}</text
          >
        </view>

        <view class="alert-timeline risk-overview">
          <view v-for="group in alertGroups" :key="group.label" class="alert-group">
            <view class="alert-group__label">{{ group.label }}</view>
            <uni-list :border="false" class="alert-group__records">
              <view v-for="item in group.records" :key="item.id" class="alert-record-wrap">
                <view class="alert-record__dot risk-record__rail" :class="`is-${item.severity}`" />
                <uni-card
                  class="alert-record risk-record"
                  margin="0"
                  padding="0"
                  :is-shadow="false"
                  @click="goDetail(item)"
                >
                  <view class="alert-record__card">
                    <view class="alert-record__topline">
                      <view class="alert-record__time">{{ item.time }}</view>
                      <view class="alert-record__tag" :class="`is-${item.severity}`">
                        {{ severityText(item.severity) }}
                      </view>
                      <view class="alert-record__arrow">
                        <uni-icons type="right" size="13" color="#8ba0b6" />
                      </view>
                    </view>
                    <view class="alert-record__heading">
                      <view class="alert-record__title">{{ item.title }}</view>
                      <view class="alert-record__department">{{ item.departmentName }}</view>
                    </view>
                    <view class="alert-record__description">{{ item.description }}</view>
                    <view class="alert-record__evidence">
                      <text class="alert-record__evidence-label">关联指标：</text>
                      <text>{{ item.duplicateIndicator }}</text>
                      <text class="alert-record__a11y">预警依据：关联指标</text>
                      <uni-icons type="right" size="12" color="#1769e8" />
                    </view>
                  </view>
                </uni-card>
              </view>
            </uni-list>
          </view>
        </view>
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import RegionTopbar from '@/region/components/region-topbar.vue';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { isAuthorizationError, unwrapMobileResponse } from '@/region/shared/view-state';
  import {
    createAlertGroups,
    createDemoAlerts,
    extractAlertRecords,
    normalizeAlertRecord,
  } from '@/region/shared/alert-demo';

  uni.hideTabBar({ fail: () => {} });

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f4f7fb' };
  const tabDefinitions = [
    { label: '全部', value: '' },
    { label: '较高风险', value: 'critical' },
    { label: '中等风险', value: 'warning' },
    { label: '提示', value: 'info' },
  ];
  const currentTab = ref(0);
  const records = ref([]);
  const loading = ref(false);
  const isDemoData = ref(false);
  const fallbackNotice = ref('');
  const errorMessage = ref('');

  const tabs = computed(() =>
    tabDefinitions.map((tab) => {
      const count = tab.value
        ? records.value.filter((record) => record.severity === tab.value).length
        : records.value.length;
      return { name: `${tab.label}（${count}）`, value: tab.value };
    }),
  );
  const visibleRecords = computed(() => {
    const severity = tabDefinitions[currentTab.value]?.value;
    return severity
      ? records.value.filter((record) => record.severity === severity)
      : records.value;
  });
  const alertGroups = computed(() => createAlertGroups(visibleRecords.value));

  const clearProtectedData = () => {
    records.value = [];
    isDemoData.value = false;
    fallbackNotice.value = '';
    errorMessage.value = '请先登录后查看风险预警';
  };
  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    clearProtectedData();
    showAuthModal('accountLogin');
    return false;
  };

  const severityText = (severity) =>
    ({ critical: '较高风险', warning: '中等风险', info: '提示' }[severity] || '提示');

  const useDemoData = (notice) => {
    records.value = createDemoAlerts(regionStore.periodValue);
    isDemoData.value = true;
    fallbackNotice.value = notice;
  };

  const loadAlerts = async () => {
    if (!ensureLogin()) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      const data = unwrapMobileResponse(
        await MobileApi.getAlerts(
          {
            periodValue: regionStore.periodValue,
            current: 1,
            size: 50,
          },
          { showError: false },
        ),
      );
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      const apiRecords = extractAlertRecords(data);
      if (apiRecords.length) {
        records.value = apiRecords.map(normalizeAlertRecord);
        isDemoData.value = false;
        fallbackNotice.value = '';
      } else {
        records.value = [];
        isDemoData.value = false;
        fallbackNotice.value = '';
      }
    } catch (error) {
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      if (isAuthorizationError(error)) {
        records.value = [];
        isDemoData.value = false;
        fallbackNotice.value = '';
        errorMessage.value = error?.msg || '当前账号无权访问领导端';
      } else {
        useDemoData('接口暂不可用，当前展示原型示例');
      }
    } finally {
      loading.value = false;
    }
  };

  const changeTab = (item) => {
    currentTab.value = Number(item?.index ?? item) || 0;
  };

  const changePeriod = (value) => {
    if (!value || value === regionStore.periodValue) return;
    regionStore.setPeriodValue(value);
    currentTab.value = 0;
    loadAlerts();
  };

  const showNoticeHint = () => {
    uni.showToast({ title: '已在预警中心', icon: 'none' });
  };

  const goDetail = (item) => {
    sheep.$router.go('/pages/region/alert-detail', {
      id: encodeURIComponent(item.id),
      periodValue: item.periodValue || regionStore.periodValue,
    });
  };

  onShow(loadAlerts);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .alerts-page {
    padding: 14rpx 18rpx 32rpx;
    background: #f4f7fb;
  }

  .tabs-card {
    margin-bottom: 10rpx;
    padding: 0 4rpx;
    border-radius: 8rpx 8rpx 0 0;
    box-shadow: none;
  }

  .alert-demo-notice {
    display: flex;
    align-items: center;
    gap: 9rpx;
    margin-bottom: 12rpx;
    padding: 12rpx 16rpx;
    border: 1rpx solid #cfe0f7;
    border-radius: 7rpx;
    background: #f1f7ff;
    color: #58728f;
    font-size: 20rpx;
    line-height: 1.4;
  }

  .alert-demo-notice__strong {
    color: #1769e8;
    font-weight: 700;
  }

  .alert-timeline {
    overflow: hidden;
  }

  .alert-group + .alert-group {
    margin-top: 12rpx;
  }

  .alert-group__label {
    padding: 0 0 9rpx 12rpx;
    color: #314a65;
    font-size: 23rpx;
    font-weight: 650;
  }

  .alert-group__records {
    position: relative;
    background: transparent;
  }

  .alert-group__records::before {
    position: absolute;
    top: 22rpx;
    bottom: 22rpx;
    left: 11rpx;
    width: 2rpx;
    background: #dce6f1;
    content: '';
  }

  .alert-record-wrap {
    position: relative;
    padding-left: 26rpx;
  }

  .alert-record-wrap + .alert-record-wrap {
    margin-top: 10rpx;
  }

  .alert-record__dot {
    position: absolute;
    z-index: 2;
    top: 24rpx;
    left: 4rpx;
    width: 12rpx;
    height: 12rpx;
    box-sizing: border-box;
    border: 3rpx solid #fff;
    border-radius: 50%;
    background: #1769e8;
    box-shadow: 0 0 0 3rpx #1769e8;
  }

  .alert-record__dot.is-warning {
    background: #f29b18;
    box-shadow: 0 0 0 3rpx #f29b18;
  }

  .alert-record__dot.is-critical {
    background: #f04444;
    box-shadow: 0 0 0 3rpx #f04444;
  }

  .alert-record {
    border: 1rpx solid #e2e9f1;
    border-radius: 9rpx;
    background: #fff;
    box-shadow: 0 5rpx 14rpx rgba(25, 58, 94, 0.045);
  }

  .alert-record__card {
    padding: 17rpx 18rpx 15rpx;
  }

  .alert-record__topline {
    display: flex;
    align-items: center;
    min-height: 30rpx;
  }

  .alert-record__time {
    color: #3a5068;
    font-size: 20rpx;
    font-variant-numeric: tabular-nums;
  }

  .alert-record__tag {
    margin-left: 13rpx;
    padding: 3rpx 9rpx;
    border-radius: 4rpx;
    background: #edf4ff;
    color: #1769e8;
    font-size: 18rpx;
    line-height: 1.35;
  }

  .alert-record__tag.is-warning {
    background: #fff2df;
    color: #e68100;
  }

  .alert-record__tag.is-critical {
    background: #fff0ef;
    color: #eb4242;
  }

  .alert-record__arrow {
    margin-left: auto;
    line-height: 1;
  }

  .alert-record__heading {
    display: flex;
    align-items: baseline;
    gap: 16rpx;
    margin-top: 9rpx;
  }

  .alert-record__title {
    flex: 1;
    min-width: 0;
    color: #1c3550;
    font-size: 25rpx;
    font-weight: 700;
    line-height: 1.35;
  }

  .alert-record__department {
    flex: none;
    max-width: 116rpx;
    overflow: hidden;
    color: #60758c;
    font-size: 19rpx;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .alert-record__description {
    display: -webkit-box;
    margin-top: 9rpx;
    overflow: hidden;
    color: #61768c;
    font-size: 20rpx;
    line-height: 1.55;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
  }

  .alert-record__evidence {
    display: flex;
    align-items: center;
    margin-top: 9rpx;
    color: #60758b;
    font-size: 19rpx;
    line-height: 1.4;
  }

  .alert-record__evidence-label {
    color: #49637e;
  }

  .alert-record__evidence > text:nth-child(2) {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .alert-record__a11y {
    position: absolute;
    width: 1rpx;
    height: 1rpx;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
  }
</style>
