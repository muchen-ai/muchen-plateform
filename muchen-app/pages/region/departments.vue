<template>
  <s-layout navbar="none" tabbar="/pages/region/departments" :bgStyle="pageBackground">
    <region-topbar
      tone="light"
      :period-value="regionStore.periodValue"
      @period-change="changePeriod"
      @notice="showNoticeHint"
    />
    <view class="region-page departments-page">
      <view class="department-topic-header department-overview">
        <view class="department-topic-header__title">部门专题</view>
        <view class="department-topic-header__more" @tap="loadDepartments">
          <text>{{ loading ? '更新中' : '更多专题' }}</text>
          <uni-icons type="right" size="13" color="#687b91" />
        </view>
      </view>
      <view
        class="department-topic-readiness department-ledger"
        aria-label="部门填报台账，总体完成率"
      >
        <su-progress
          :percentage="overallCompletion"
          :stroke-width="3"
          :no-data="true"
          bg-color="#1769e8"
          in-bg-color="#e8eef5"
        />
      </view>

      <view v-if="isDemoData" class="department-demo-notice" @tap="loadDepartments">
        <uni-icons type="info-filled" size="14" color="#a16a12" />
        <text>当前展示演示数据</text>
        <text v-if="errorMessage" class="department-demo-notice__action">点击重试</text>
      </view>

      <view v-if="loading && !departments.length" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载部门专题" paddingTop="180" />
      </view>
      <s-empty
        v-else-if="!departments.length"
        :icon="errorMessage ? '/static/internet-empty.png' : '/static/data-empty.png'"
        :text="errorMessage || '当前期暂无部门专题'"
        :showAction="Boolean(errorMessage)"
        actionText="重新加载"
        paddingTop="180"
        @clickAction="loadDepartments"
      />
      <view v-else class="department-topic-grid department-matrix">
        <s-menu-grid :data="departmentGrid" :styles="gridStyles" />
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import RegionTopbar from '@/region/components/region-topbar.vue';
  import {
    clampPercentage,
    isAuthorizationError,
    unwrapMobileResponse,
  } from '@/region/shared/view-state';
  import {
    createDemoDepartments,
    fallbackDepartmentCover,
    resolveDepartmentCollection,
  } from '@/region/shared/department-demo';

  uni.hideTabBar({ fail: () => {} });

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f5f8fc' };
  const gridStyles = { bgType: 'color', bgColor: 'transparent' };
  const departments = ref(createDemoDepartments(regionStore.periodValue));
  const loading = ref(false);
  const errorMessage = ref('');
  const isDemoData = ref(true);
  let requestSequence = 0;

  const totalSubmitted = computed(() =>
    departments.value.reduce((sum, department) => sum + Number(department.submitted || 0), 0),
  );
  const totalTasks = computed(() =>
    departments.value.reduce((sum, department) => sum + Number(department.total || 0), 0),
  );
  const overallCompletion = computed(() => {
    if (totalTasks.value) {
      return clampPercentage((totalSubmitted.value / totalTasks.value) * 100);
    }
    const rates = departments.value
      .map((department) => Number(department.completionRate))
      .filter(Number.isFinite);
    return rates.length
      ? clampPercentage(rates.reduce((sum, rate) => sum + rate, 0) / rates.length)
      : 0;
  });

  const departmentGrid = computed(() => ({
    column: 2,
    border: false,
    space: 0,
    list: departments.value.map((department, index) => {
      const departmentKey = department.id ?? department.code ?? department.name;
      return {
        title: department.name,
        subtitle:
          department.subtitle ||
          department.description ||
          `${clampPercentage(department.completionRate)}% 数据就绪`,
        titleColor: '#ffffff',
        subtitleColor: '#e6f0fb',
        backgroundUrl: fallbackDepartmentCover(department, index),
        url: `/pages/region/department-detail?id=${encodeURIComponent(
          departmentKey,
        )}&periodValue=${encodeURIComponent(regionStore.periodValue)}`,
      };
    }),
  }));

  const clearProtectedData = () => {
    departments.value = [];
    isDemoData.value = false;
    errorMessage.value = '请先登录后查看部门专题';
  };
  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    clearProtectedData();
    showAuthModal('accountLogin');
    return false;
  };

  const changePeriod = (nextPeriod) => {
    if (!nextPeriod || nextPeriod === regionStore.periodValue) return;
    regionStore.setPeriodValue(nextPeriod);
    loadDepartments();
  };

  const showNoticeHint = () => {
    sheep.$router.go('/pages/region/alerts');
  };

  const loadDepartments = async () => {
    if (!ensureLogin()) return;
    const requestId = ++requestSequence;
    const requestedPeriod = regionStore.periodValue;
    loading.value = true;
    errorMessage.value = '';
    try {
      const payload = unwrapMobileResponse(
        await MobileApi.getDepartments(requestedPeriod, { showError: false }),
      );
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      if (requestId !== requestSequence || requestedPeriod !== regionStore.periodValue) return;
      departments.value = resolveDepartmentCollection(payload, requestedPeriod);
      isDemoData.value = departments.value.some((department) => department.isDemo);
    } catch (error) {
      if (!userStore.isLogin) {
        clearProtectedData();
        return;
      }
      if (requestId !== requestSequence || requestedPeriod !== regionStore.periodValue) return;
      if (isAuthorizationError(error)) {
        departments.value = [];
        isDemoData.value = false;
        errorMessage.value = '当前账号暂无部门专题访问权限';
      } else {
        departments.value = createDemoDepartments(requestedPeriod);
        isDemoData.value = true;
        errorMessage.value = '实时部门数据暂不可用';
      }
    } finally {
      if (requestId === requestSequence) loading.value = false;
    }
  };

  onShow(loadDepartments);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/palette.scss';
  @import '@/region/shared/page.scss';

  .departments-page {
    padding-top: 14rpx;
    background: region-canvas;
  }

  .department-topic-header {
    display: flex;
    min-height: 74rpx;
    align-items: center;
    justify-content: space-between;
    gap: 20rpx;
    padding: 0 4rpx;
  }

  .department-topic-header__title {
    color: region-title;
    font-size: 31rpx;
    font-weight: 700;
    letter-spacing: 1rpx;
  }

  .department-topic-header__more {
    display: flex;
    flex: none;
    align-items: center;
    gap: 4rpx;
    color: region-muted;
    font-size: 21rpx;
  }

  .department-topic-readiness {
    height: 5rpx;
    overflow: hidden;
    margin: -3rpx 0 13rpx;
    border-radius: 3rpx;
  }

  .department-demo-notice {
    display: flex;
    min-height: 48rpx;
    align-items: center;
    gap: 7rpx;
    margin-bottom: 12rpx;
    border: 1rpx solid #efdcb8;
    border-radius: 7rpx;
    padding: 0 14rpx;
    background: #fffaf0;
    color: #8d641f;
    font-size: 20rpx;
  }

  .department-demo-notice__action {
    margin-left: auto;
    color: region-primary;
  }

  .department-topic-grid {
    overflow: hidden;
    border-radius: 10rpx;
  }

  .department-topic-grid :deep(.menu-grid) {
    gap: 14rpx;
  }

  .department-topic-grid :deep(.menu-grid-item) {
    width: calc(50% - 7rpx) !important;
    min-height: 216rpx;
    overflow: hidden;
    border: 1rpx solid region-border;
    border-radius: 14rpx;
    box-shadow: region-shadow;
  }

  .department-topic-grid :deep(.menu-grid-item.has-cover::before) {
    background: linear-gradient(180deg, rgba(16, 43, 77, 0.03) 8%, rgba(16, 43, 77, 0.68) 100%);
  }

  .department-topic-grid :deep(.menu-grid-item.has-cover .grid-item-box) {
    align-items: flex-start;
    justify-content: flex-end;
    padding: 0 9rpx 2rpx;
  }

  .department-topic-grid :deep(.grid-text) {
    font-size: 28rpx;
    font-weight: 700;
    letter-spacing: 1rpx;
  }

  .department-topic-grid :deep(.grid-tip) {
    margin-top: 5rpx;
    font-size: 19rpx;
  }
</style>
