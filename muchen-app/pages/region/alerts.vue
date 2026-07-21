<template>
  <s-layout title="预警" navbar="normal" tabbar="/pages/region/alerts" :bgStyle="pageBackground">
    <view class="region-page">
      <view class="tabs-card region-card region-section">
        <su-tabs
          :list="tabs"
          :current="currentTab"
          :scrollable="false"
          line-color="#1769e8"
          @change="changeTab"
        />
      </view>

      <view v-if="loading" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载风险预警" paddingTop="180" />
      </view>
      <view v-else-if="errorMessage" class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage"
          showAction
          actionText="重新加载"
          paddingTop="180"
          @clickAction="loadAlerts"
        />
      </view>
      <s-empty
        v-else-if="!records.length"
        icon="/static/data-empty.png"
        text="当前期暂无风险预警"
        paddingTop="180"
      />
      <uni-list v-else :border="false">
        <uni-card
          v-for="item in records"
          :key="item.id"
          class="region-list-card"
          margin="0 0 9px"
          padding="14px"
          :is-shadow="false"
          @click="goDetail(item)"
        >
          <view class="alert-head">
            <view class="region-label">{{ item.title }}</view>
            <view class="region-chip" :class="item.severity">{{ severityText(item.severity) }}</view>
          </view>
          <view class="alert-description">{{ item.description || '暂无风险描述' }}</view>
          <view class="region-meta-row">
            <text>类型 {{ item.type || '未分类' }}</text>
            <uni-icons type="right" size="14" color="#7b8998" />
          </view>
        </uni-card>
      </uni-list>
    </view>
  </s-layout>
</template>

<script setup>
  import { ref } from 'vue';
  import { onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { unwrapMobileResponse } from '@/region/shared/view-state';

  uni.hideTabBar({ fail: () => {} });

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f3f6fa' };
  const tabs = [
    { name: '全部', value: '' },
    { name: '高风险', value: 'critical' },
    { name: '需关注', value: 'warning' },
    { name: '提示', value: 'info' },
  ];
  const currentTab = ref(0);
  const records = ref([]);
  const loading = ref(false);
  const errorMessage = ref('');

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };

  const severityText = (severity) => ({ critical: '高风险', warning: '需关注', info: '提示' })[severity] || '提示';

  const loadAlerts = async () => {
    if (!ensureLogin()) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      const severity = tabs[currentTab.value]?.value || undefined;
      const data = unwrapMobileResponse(
        await MobileApi.getAlerts({ periodValue: regionStore.periodValue, current: 1, size: 50, severity }),
      );
      records.value = data?.records || [];
    } catch (error) {
      records.value = [];
      errorMessage.value = error?.message || '风险预警加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  };

  const changeTab = (item) => {
    currentTab.value = Number(item?.index ?? item) || 0;
    loadAlerts();
  };

  const goDetail = (item) => {
    sheep.$router.go('/pages/region/alert-detail', {
      id: encodeURIComponent(item.id),
      periodValue: regionStore.periodValue,
    });
  };

  onShow(loadAlerts);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .tabs-card {
    padding: 0 8rpx;
  }

  .alert-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 18rpx;
  }

  .alert-head .region-label {
    flex: 1;
    min-width: 0;
  }

  .alert-description {
    display: -webkit-box;
    margin-top: 18rpx;
    overflow: hidden;
    color: #536477;
    font-size: 25rpx;
    line-height: 1.6;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }
</style>
