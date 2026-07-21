<template>
  <s-layout title="指标" navbar="normal" tabbar="/pages/region/indicators" :bgStyle="pageBackground">
    <view class="region-page">
      <view class="filter-card region-card region-section">
        <su-tabs
          :list="tabs"
          :current="currentTab"
          :scrollable="false"
          line-color="#1769e8"
          @change="changeTab"
        />
        <uni-easyinput
          v-model="keyword"
          prefix-icon="search"
          placeholder="搜索指标名称、编码或部门"
          confirm-type="search"
          @confirm="loadIndicators"
        />
      </view>

      <view v-if="loading" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载指标" paddingTop="180" />
      </view>
      <view v-else-if="errorMessage" class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage"
          showAction
          actionText="重新加载"
          paddingTop="180"
          @clickAction="loadIndicators"
        />
      </view>
      <s-empty
        v-else-if="!visibleRecords.length"
        icon="/static/data-empty.png"
        text="当前筛选条件下暂无指标"
        paddingTop="180"
      />
      <uni-list v-else :border="false">
        <uni-card
          v-for="item in visibleRecords"
          :key="item.code"
          class="region-list-card"
          margin="0 0 9px"
          padding="14px"
          :is-shadow="false"
          @click="goDetail(item)"
        >
          <view class="indicator-head">
            <view class="region-label">{{ item.name }}</view>
            <view class="region-chip">{{ item.departmentName || '未分配部门' }}</view>
          </view>
          <view class="region-value indicator-value">
            {{ displayValue(item.value) }}<text class="region-unit">{{ item.unit || '' }}</text>
          </view>
          <view class="region-meta-row">
            <text>编码 {{ item.code }}</text>
            <text>完整度 {{ item.filledCount || 0 }}/{{ item.totalCount || 0 }}</text>
          </view>
        </uni-card>
      </uni-list>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { filterIndicatorRecords, unwrapMobileResponse } from '@/region/shared/view-state';

  uni.hideTabBar({ fail: () => {} });

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f3f6fa' };
  const tabs = [{ name: '全部', value: 'all' }, { name: '有数据', value: 'available' }, { name: '待补齐', value: 'missing' }];
  const currentTab = ref(0);
  const keyword = ref('');
  const records = ref([]);
  const loading = ref(false);
  const errorMessage = ref('');

  const visibleRecords = computed(() =>
    filterIndicatorRecords(records.value, {
      status: tabs[currentTab.value]?.value || 'all',
      keyword: keyword.value,
    }),
  );

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };

  const displayValue = (value) =>
    value === null || value === undefined || String(value).trim() === '' ? '暂无数据' : value;

  const changeTab = (item) => {
    currentTab.value = Number(item?.index ?? item) || 0;
  };

  const loadIndicators = async () => {
    if (!ensureLogin()) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      const data = unwrapMobileResponse(
        await MobileApi.getIndicators({
          periodValue: regionStore.periodValue,
          current: 1,
          size: 50,
          keyword: keyword.value.trim() || undefined,
        }),
      );
      records.value = data?.records || [];
    } catch (error) {
      records.value = [];
      errorMessage.value = error?.message || '指标加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  };

  const goDetail = (item) => {
    sheep.$router.go('/pages/region/indicator-detail', {
      code: encodeURIComponent(item.code),
      periodValue: regionStore.periodValue,
    });
  };

  onShow(loadIndicators);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .filter-card {
    padding: 0 20rpx 20rpx;
  }

  .indicator-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16rpx;
  }

  .indicator-head .region-label {
    flex: 1;
    min-width: 0;
  }

  .indicator-value {
    margin-top: 20rpx;
  }
</style>
