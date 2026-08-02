<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f6f8ff' }">
    <alert-receipt-prototype-canvas
      v-if="isPrototypeCanvas"
      @back-to-alerts="backToAlerts"
      @continue-ai="continueAi"
    />
    <view v-else class="alert-receipt-page">
      <view class="alert-receipt-card">
        <view class="alert-receipt-icon" aria-hidden="true">
          <text class="alert-receipt-icon__glyph cicon-done-all"></text>
        </view>

        <text class="alert-receipt-title">{{ fixture.title }}</text>
        <text class="alert-receipt-subtitle">{{ fixture.subtitle }}</text>

        <view class="alert-receipt-panel" aria-label="预警处置回执信息">
          <view v-for="row in fixture.rows" :key="row.label" class="alert-receipt-row">
            <text class="alert-receipt-row__label">{{ row.label }}</text>
            <text class="alert-receipt-row__value">{{ row.value }}</text>
          </view>
        </view>

        <view
          class="alert-receipt-action alert-receipt-action--primary"
          aria-label="返回预警列表"
          role="button"
          tabindex="0"
          @tap="backToAlerts"
          @keydown.enter.prevent="backToAlerts"
          @keydown.space.prevent="backToAlerts"
        >
          <text>返回预警列表</text>
          <uni-icons type="arrowthinright" size="54" color="#ffffff" />
        </view>
        <view
          class="alert-receipt-action alert-receipt-action--secondary"
          aria-label="继续问 AI"
          role="button"
          tabindex="0"
          @tap="continueAi"
          @keydown.enter.prevent="continueAi"
          @keydown.space.prevent="continueAi"
        >
          <uni-icons type="chat" size="36" color="#276dec" />
          <text>继续问 AI</text>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createAlertReceiptFixture } from '@/region/mock/alert-receipt';
  import AlertReceiptPrototypeCanvas from '@/region/components/alert-receipt-prototype-canvas.vue';

  const fixture = ref(createAlertReceiptFixture());
  const isPrototypeVisual = ref(false);
  const isPrototypeCanvas = computed(
    () =>
      isPrototypeVisual.value &&
      fixture.value.alertId === 'fixed-asset-investment-growth' &&
      fixture.value.departmentId === 'development' &&
      fixture.value.status === 'processing' &&
      fixture.value.sentAt === '2026-07-27 10:42',
  );

  const backToAlerts = () => {
    sheep.$router.go('/pages/region/alerts', {
      prototypeScene: 'disposed',
      alertId: fixture.value.alertId,
    });
  };

  const continueAi = () => {
    sheep.$router.go('/pages/region/ai-chat', {
      prototypeScene: 'indicator-answer',
      alertId: fixture.value.alertId,
    });
  };

  onLoad((options = {}) => {
    fixture.value = createAlertReceiptFixture(options);
    isPrototypeVisual.value = options?.prototypeVisual === '1';
  });
</script>

<style lang="scss" scoped>
  .alert-receipt-page {
    min-height: 100vh;
    padding: 339rpx 35rpx 80rpx;
    background: radial-gradient(
        circle at 50% 24%,
        rgba(230, 235, 249, 0.95) 0,
        rgba(246, 248, 255, 0) 398rpx
      ),
      #f6f8ff;
    box-sizing: border-box;
    color: #132744;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .alert-receipt-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: 941rpx;
    padding: 71rpx 38rpx 44rpx;
    border: 2rpx solid #dfe6f0;
    border-radius: 28rpx;
    background-color: #ffffff;
    box-shadow: 0 30rpx 64rpx rgba(42, 73, 118, 0.1);
    box-sizing: border-box;
  }

  .alert-receipt-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 157rpx;
    height: 157rpx;
    margin-bottom: 23rpx;
    border-radius: 50%;
    background-color: #edf4ff;
    transform: translateY(-4rpx);
  }

  .alert-receipt-icon__glyph {
    color: #276dec;
    font-size: 83rpx;
    line-height: 1;
    transform: translate(1rpx, -2rpx);
  }

  .alert-receipt-title {
    color: #122544;
    font-size: 45rpx;
    font-weight: 600;
    line-height: 1.12;
    letter-spacing: 0;
    text-align: center;
  }

  .alert-receipt-subtitle {
    margin-top: 15rpx;
    color: #7f8896;
    font-size: 20rpx;
    font-weight: 300;
    line-height: 1.35;
    letter-spacing: 0;
    text-align: center;
    transform: translateY(-4rpx);
  }

  .alert-receipt-panel {
    width: 100%;
    margin-top: 32rpx;
    padding: 12rpx 28rpx;
    border: 2rpx solid #dce4ee;
    border-radius: 18rpx;
    background-color: #fafcff;
    box-sizing: border-box;
  }

  .alert-receipt-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 69rpx;
    border-bottom: 2rpx solid #e3e9f0;
  }

  .alert-receipt-row:last-child {
    border-bottom: 0;
  }

  .alert-receipt-row__label {
    flex: 0 0 auto;
    color: #858d9c;
    font-size: 19rpx;
    font-weight: 300;
    line-height: 1.25;
    letter-spacing: 0;
  }

  .alert-receipt-row__value {
    max-width: 390rpx;
    color: #15243c;
    font-size: 19rpx;
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: 0;
    text-align: right;
  }

  .alert-receipt-action {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 80rpx;
    border-radius: 12rpx;
    box-sizing: border-box;
    color: #276dec;
    font-size: 24rpx;
    font-weight: 500;
    line-height: 1;
    letter-spacing: 0;
  }

  .alert-receipt-action:focus-visible {
    outline: 4rpx solid rgba(39, 109, 236, 0.36);
    outline-offset: 4rpx;
  }

  .alert-receipt-action--primary {
    gap: 20rpx;
    margin-top: 42rpx;
    color: #ffffff;
    background-color: #2e5af2;
    box-shadow: 0 14rpx 28rpx rgba(46, 90, 242, 0.18);
  }

  .alert-receipt-action--secondary {
    gap: 14rpx;
    height: 76rpx;
    margin-top: 17rpx;
    border: 2rpx solid #d6e0ea;
    background-color: #ffffff;
  }
</style>
