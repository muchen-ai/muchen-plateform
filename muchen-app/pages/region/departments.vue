<template>
  <s-layout title="部门专题" navbar="normal" tabbar="/pages/region/departments" :bgStyle="pageBackground">
    <view class="region-page">
      <view class="intro region-card region-section">
        <view class="region-label">部门专题</view>
        <view class="region-muted intro-text">按当前期真实填报任务展示部门进度与指标</view>
      </view>

      <view v-if="loading" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载部门专题" paddingTop="180" />
      </view>
      <view v-else-if="errorMessage" class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage"
          showAction
          actionText="重新加载"
          paddingTop="180"
          @clickAction="loadDepartments"
        />
      </view>
      <s-empty
        v-else-if="!departments.length"
        icon="/static/data-empty.png"
        text="当前期暂无部门专题"
        paddingTop="180"
      />
      <template v-else>
        <view class="department-grid region-card region-section">
          <s-menu-grid :data="departmentGrid" :styles="gridStyles" />
        </view>
        <uni-card title="填报进度" margin="0" padding="0" :is-shadow="false">
          <view v-for="department in departments" :key="department.id" class="progress-row">
            <view class="progress-copy">
              <text class="department-name">{{ department.name }}</text>
              <text class="region-muted">{{ department.submitted || 0 }}/{{ department.total || 0 }}</text>
            </view>
            <su-progress
              :percentage="clampPercentage(department.completionRate)"
              :stroke-width="7"
              bg-color="#1aa698"
              in-bg-color="#e5edf4"
            />
          </view>
        </uni-card>
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { clampPercentage, unwrapMobileResponse } from '@/region/shared/view-state';

  uni.hideTabBar({ fail: () => {} });

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f3f6fa' };
  const gridStyles = { bgType: 'color', bgColor: '#ffffff' };
  const departments = ref([]);
  const loading = ref(false);
  const errorMessage = ref('');

  const departmentGrid = computed(() => ({
    column: 3,
    border: false,
    space: 0,
    list: departments.value.map((department) => ({
      title: department.name,
      subtitle: `${clampPercentage(department.completionRate)}%`,
      titleColor: '#1d2c3e',
      subtitleColor: '#177b70',
      iconUrl: '/static/logo.png',
      url: `/pages/region/department-detail?id=${encodeURIComponent(department.id)}&periodValue=${regionStore.periodValue}`,
    })),
  }));

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };

  const loadDepartments = async () => {
    if (!ensureLogin()) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      departments.value = unwrapMobileResponse(
        await MobileApi.getDepartments(regionStore.periodValue),
      ) || [];
    } catch (error) {
      departments.value = [];
      errorMessage.value = error?.message || '部门专题加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  };

  onShow(loadDepartments);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .intro {
    padding: 24rpx;
  }

  .intro-text {
    margin-top: 8rpx;
  }

  .department-grid {
    overflow: hidden;
  }

  .progress-row {
    padding: 22rpx 20rpx;
    border-bottom: 1rpx solid #edf1f5;
  }

  .progress-row:last-child {
    border-bottom: 0;
  }

  .progress-copy {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12rpx;
  }

  .department-name {
    color: #26384c;
    font-size: 25rpx;
  }
</style>
