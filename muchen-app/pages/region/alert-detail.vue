<template>
  <s-layout title="预警详情" navbar="normal" :bgStyle="pageBackground">
    <view class="region-page">
      <view v-if="loading" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在加载预警详情" paddingTop="180" />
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
      <template v-else-if="alert">
        <uni-card :title="alert.title" margin="0 0 10px" padding="16px" :is-shadow="false">
          <view class="alert-status">
            <view class="region-chip" :class="alert.severity">{{ severityText(alert.severity) }}</view>
            <text class="region-muted">{{ periodValue }}</text>
          </view>
          <view class="description">{{ alert.description || '暂无风险描述' }}</view>
        </uni-card>

        <uni-card title="预警依据" margin="0" padding="0" :is-shadow="false">
          <uni-list :border="false">
            <uni-list-item title="风险类型" :right-text="alert.type || '未分类'" />
            <uni-list-item title="风险等级" :right-text="severityText(alert.severity)" />
            <uni-list-item
              v-if="alert.indicatorCode"
              title="关联指标"
              :right-text="alert.indicatorCode"
              show-arrow
              clickable
              @click="goIndicator"
            />
          </uni-list>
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
  import { unwrapMobileResponse } from '@/region/shared/view-state';

  const userStore = sheep.$store('user');
  const regionStore = sheep.$store('region');
  const pageBackground = { backgroundColor: '#f3f6fa' };
  const id = ref('');
  const queryPeriod = ref('');
  const alert = ref(null);
  const loading = ref(false);
  const errorMessage = ref('');
  const periodValue = computed(() => queryPeriod.value || regionStore.periodValue);

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };
  const severityText = (severity) => ({ critical: '高风险', warning: '需关注', info: '提示' })[severity] || '提示';

  const loadDetail = async () => {
    if (!ensureLogin() || !id.value) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      alert.value = unwrapMobileResponse(await MobileApi.getAlert(id.value, periodValue.value));
    } catch (error) {
      alert.value = null;
      errorMessage.value = error?.message || '预警详情加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  };

  const goIndicator = () => {
    if (!alert.value?.indicatorCode) return;
    sheep.$router.go('/pages/region/indicator-detail', {
      code: encodeURIComponent(alert.value.indicatorCode),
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

  .alert-status {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .description {
    margin-top: 24rpx;
    color: #35475c;
    font-size: 27rpx;
    line-height: 1.75;
  }
</style>
