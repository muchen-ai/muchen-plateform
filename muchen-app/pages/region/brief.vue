<template>
  <s-layout title="数据简报" navbar="normal" :bgStyle="pageBackground">
    <view class="region-page">
      <view class="brief-intro region-card region-section">
        <view class="region-label">数据简报</view>
        <view class="region-muted">基于当前期真实汇总数据形成的规则汇总</view>
      </view>

      <view v-if="loading" class="region-empty-wrap">
        <s-empty icon="/static/data-empty.png" text="正在生成数据简报" paddingTop="180" />
      </view>
      <view v-else-if="errorMessage" class="region-empty-wrap">
        <s-empty
          icon="/static/internet-empty.png"
          :text="errorMessage"
          showAction
          actionText="重新加载"
          paddingTop="180"
          @clickAction="loadBrief"
        />
      </view>
      <s-empty
        v-else-if="!brief?.available"
        icon="/static/data-empty.png"
        text="当前期暂无可用数据简报"
        paddingTop="180"
      />
      <template v-else>
        <uni-card
          v-for="section in brief.sections || []"
          :key="section.title"
          :title="section.title"
          margin="0 0 10px"
          padding="0"
          :is-shadow="false"
        >
          <uni-list :border="false">
            <uni-list-item
              v-for="item in section.items || []"
              :key="item.label"
              :title="item.label"
              :note="changeText(item.yearOnYear)"
              :right-text="`${item.value || '暂无数据'}${item.unit ? ` ${item.unit}` : ''}`"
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
  const queryPeriod = ref('');
  const brief = ref(null);
  const loading = ref(false);
  const errorMessage = ref('');
  const periodValue = computed(() => queryPeriod.value || regionStore.periodValue);

  const ensureLogin = () => {
    if (userStore.isLogin) return true;
    showAuthModal('accountLogin');
    return false;
  };

  const changeText = (value) => {
    const numericValue = Number(value);
    return Number.isFinite(numericValue) ? `同比 ${numericValue > 0 ? '+' : ''}${numericValue}%` : '';
  };

  const loadBrief = async () => {
    if (!ensureLogin()) return;
    loading.value = true;
    errorMessage.value = '';
    try {
      brief.value = unwrapMobileResponse(await MobileApi.getBrief(periodValue.value));
    } catch (error) {
      brief.value = null;
      errorMessage.value = error?.message || '数据简报加载失败，请稍后重试';
    } finally {
      loading.value = false;
    }
  };

  onLoad((options) => {
    queryPeriod.value = options.periodValue || '';
  });
  onShow(loadBrief);
</script>

<style lang="scss" scoped>
  @import '@/region/shared/page.scss';

  .brief-intro {
    padding: 24rpx;
  }

  .brief-intro .region-muted {
    margin-top: 8rpx;
    line-height: 1.6;
  }
</style>
