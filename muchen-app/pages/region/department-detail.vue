<template>
  <s-layout title="专题详情" navbar="normal" :bgStyle="pageBackground">
    <view class="region-page">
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
          @clickAction="loadDetail"
        />
      </view>
      <template v-else-if="department">
        <uni-card :title="department.name" :sub-title="periodValue" margin="0 0 10px" padding="16px" :is-shadow="false">
          <view class="detail-primary">
            <view>
              <view class="region-value">{{ completionRate }}<text class="region-unit">%</text></view>
              <view class="region-muted">填报完成率</view>
            </view>
            <view class="region-chip">{{ department.submitted || 0 }}/{{ department.total || 0 }} 已提交</view>
          </view>
          <su-progress
            class="detail-progress"
            :percentage="completionRate"
            :stroke-width="8"
            bg-color="#1aa698"
            in-bg-color="#e5edf4"
          />
        </uni-card>

        <uni-card title="部门指标" margin="0" padding="0" :is-shadow="false">
          <uni-list v-if="department.indicators?.length" :border="false">
            <uni-list-item
              v-for="item in department.indicators"
              :key="item.code"
              :title="item.name"
              :note="`编码 ${item.code}`"
              :right-text="`${displayValue(item.value)} ${item.unit || ''}`"
              show-arrow
              clickable
              @click="goIndicator(item)"
            />
          </uni-list>
          <s-empty v-else icon="/static/data-empty.png" text="当前期暂无部门指标" paddingTop="80" />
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
  const id = ref('');
  const queryPeriod = ref('');
  const department = ref(null);
  const loading = ref(false);
  const errorMessage = ref('');
  const periodValue = computed(() => queryPeriod.value || regionStore.periodValue);
  const completionRate = computed(() => clampPercentage(department.value?.completionRate));

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };
  const displayValue = (value) =>
    value === null || value === undefined || String(value).trim() === '' ? '暂无数据' : value;

  const loadDetail = async () => {
    if (!ensureLogin() || !id.value) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      department.value = unwrapMobileResponse(
        await MobileApi.getDepartment(id.value, periodValue.value),
      );
    } catch (error) {
      department.value = null;
      errorMessage.value = error?.message || '部门专题加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  };

  const goIndicator = (item) => {
    sheep.$router.go('/pages/region/indicator-detail', {
      code: encodeURIComponent(item.code),
      periodValue: periodValue.value,
    });
  };

  onLoad((options) => {
    id.value = decodeURIComponent(options.id || '');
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
