<template>
  <s-layout title="指标详情" navbar="normal" :bgStyle="pageBackground">
    <view class="region-page">
      <view v-if="loading" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载指标详情" paddingTop="180" />
      </view>
      <view v-else-if="errorMessage" class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage"
          showAction
          actionText="重新加载"
          paddingTop="180"
          @clickAction="loadDetail"
        />
      </view>
      <template v-else-if="indicator">
        <uni-card :title="indicator.name" :sub-title="indicator.code" margin="0 0 10px" padding="16px" :is-shadow="false">
          <view class="detail-primary">
            <view class="region-value">
              {{ displayValue(indicator.value) }}<text class="region-unit">{{ indicator.unit || '' }}</text>
            </view>
            <view class="region-chip">{{ indicator.department?.name || '未分配部门' }}</view>
          </view>
          <view class="region-meta-row">
            <text>完整度 {{ indicator.filledCount || 0 }}/{{ indicator.totalCount || 0 }}</text>
            <text>{{ periodValue }}</text>
          </view>
          <su-progress
            class="detail-progress"
            :percentage="completionRate"
            :stroke-width="8"
            bg-color="#1aa698"
            in-bg-color="#e5edf4"
          />
        </uni-card>

        <uni-card title="历史趋势" margin="0 0 10px" padding="0" :is-shadow="false">
          <uni-list v-if="indicator.trend?.length" :border="false">
            <uni-list-item
              v-for="item in indicator.trend"
              :key="item.periodValue"
              :title="item.periodValue"
              :right-text="`${displayValue(item.value)} ${indicator.unit || ''}`"
            />
          </uni-list>
          <s-empty v-else icon="/static/data-empty.png" text="暂无历史趋势" paddingTop="60" />
        </uni-card>

        <uni-card title="缺报部门" margin="0" padding="0" :is-shadow="false">
          <uni-list v-if="indicator.missingDepartments?.length" :border="false">
            <uni-list-item
              v-for="name in indicator.missingDepartments"
              :key="name"
              :title="name"
              right-text="待补齐"
            />
          </uni-list>
          <s-empty v-else icon="/static/data-empty.png" text="当前期无缺报部门" paddingTop="60" />
        </uni-card>
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad, onShow } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import MobileApi from '@/sheep/api/region/mobile';
  import { showAuthModal } from '@/sheep/hooks/useModal';
  import { clampPercentage, unwrapMobileResponse } from '@/region/shared/view-state';

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f3f6fa' };
  const code = ref('');
  const queryPeriod = ref('');
  const indicator = ref(null);
  const loading = ref(false);
  const errorMessage = ref('');
  const periodValue = computed(() => queryPeriod.value || regionStore.periodValue);
  const completionRate = computed(() => {
    const total = Number(indicator.value?.totalCount || 0);
    return total ? clampPercentage((Number(indicator.value?.filledCount || 0) / total) * 100) : 0;
  });

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };
  const displayValue = (value) =>
    value === null || value === undefined || String(value).trim() === '' ? '暂无数据' : value;

  const loadDetail = async () => {
    if (!ensureLogin() || !code.value) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      indicator.value = unwrapMobileResponse(await MobileApi.getIndicator(code.value, periodValue.value));
    } catch (error) {
      indicator.value = null;
      errorMessage.value = error?.message || '指标详情加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  };

  onLoad((options) => {
    code.value = decodeURIComponent(options.code || '');
    queryPeriod.value = options.periodValue || '';
  });
  onShow(loadDetail);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .detail-primary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20rpx;
  }

  .detail-progress {
    display: block;
    margin-top: 22rpx;
  }
</style>
