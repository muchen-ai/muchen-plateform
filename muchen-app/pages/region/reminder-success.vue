<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f5f7fc' }">
    <reminder-success-prototype-canvas
      v-if="isPrototypeCanvas"
      @back-to-progress="backToProgress"
      @continue-reminder="continueReminder"
    />
    <view v-else class="reminder-success-page">
      <view class="reminder-success-card">
        <view class="reminder-success-icon" aria-hidden="true">
          <text class="reminder-success-icon__glyph cicon-notice-o"></text>
        </view>

        <text class="reminder-success-title">催办已发送</text>
        <text class="reminder-success-subtitle">通知已发送至相关部门责任人</text>

        <view class="reminder-success-stats">
          <view class="reminder-success-row">
            <text class="reminder-success-row__label">覆盖部门</text>
            <text class="reminder-success-row__value">
              {{ fixture.coveredDepartmentCount }}个
            </text>
          </view>
          <view class="reminder-success-divider" />
          <view class="reminder-success-row">
            <text class="reminder-success-row__label">责任人数</text>
            <text class="reminder-success-row__value">{{ fixture.ownerCount }}人</text>
          </view>
          <view class="reminder-success-divider" />
          <view class="reminder-success-row">
            <text class="reminder-success-row__label">通知渠道</text>
            <text class="reminder-success-row__value">{{ fixture.channelText }}</text>
          </view>
          <view class="reminder-success-divider" />
          <view class="reminder-success-row">
            <text class="reminder-success-row__label">发送时间</text>
            <text class="reminder-success-row__value">{{ fixture.sentAt }}</text>
          </view>
        </view>

        <view
          class="reminder-success-action reminder-success-action--primary"
          aria-label="返回填报进度"
          role="button"
          tabindex="0"
          @tap="backToProgress"
          @keydown.enter.prevent="backToProgress"
          @keydown.space.prevent="backToProgress"
        >
          <text>返回填报进度</text>
          <uni-icons type="arrowthinright" size="54" color="#ffffff" />
        </view>
        <view
          class="reminder-success-action reminder-success-action--secondary"
          aria-label="继续催办其他部门"
          role="button"
          tabindex="0"
          @tap="continueReminder"
          @keydown.enter.prevent="continueReminder"
          @keydown.space.prevent="continueReminder"
        >
          <text>继续催办其他部门</text>
        </view>
      </view>
    </view>
  </s-layout>
</template>
<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createReminderSuccessFixture } from '@/region/mock/reminder-success';
  import ReminderSuccessPrototypeCanvas from '@/region/components/reminder-success-prototype-canvas.vue';

  const fixture = ref(createReminderSuccessFixture());
  const isPrototypeVisual = ref(false);
  const hasRouteOverrides = ref(false);
  const isPrototypeCanvas = computed(
    () => isPrototypeVisual.value && !hasRouteOverrides.value,
  );

  const hasOwnStringValue = (options, key) =>
    Object.hasOwn(options, key) && typeof options[key] === 'string' && options[key].length > 0;

  const backToProgress = () => {
    sheep.$router.go('/pages/region/reporting-progress', { prototypeScene: 'complete' });
  };
  const continueReminder = () => {
    sheep.$router.go('/pages/region/report-reminder', { prototypeScene: 'complete' });
  };

  onLoad((options = {}) => {
    fixture.value = createReminderSuccessFixture(options);
    isPrototypeVisual.value = options.prototypeVisual === '1';
    hasRouteOverrides.value = ['departmentIds', 'channelIds', 'sentAt'].some((key) =>
      hasOwnStringValue(options, key),
    );
  });
</script>

<style lang="scss" scoped>
  .reminder-success-page {
    min-height: 100vh;
    padding: 339rpx 35rpx 80rpx;
    background: radial-gradient(
        circle at 50% 24%,
        rgba(228, 234, 249, 0.9) 0,
        rgba(245, 247, 252, 0) 390rpx
      ),
      #f5f7fc;
    box-sizing: border-box;
  }

  .reminder-success-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: 941rpx;
    padding: 70rpx 38rpx 44rpx;
    border: 2rpx solid #dfe6ef;
    border-radius: 28rpx;
    background-color: #ffffff;
    box-shadow: 0 28rpx 62rpx rgba(37, 67, 108, 0.1);
    box-sizing: border-box;
  }

  .reminder-success-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 157rpx;
    height: 157rpx;
    margin-bottom: 24rpx;
    border-radius: 50%;
    background-color: #fff0e2;
    transform: translateY(-6rpx);
  }

  .reminder-success-icon__glyph {
    color: #ed7237;
    font-size: 82rpx;
    line-height: 1;
    transform: translate(2rpx, -4rpx);
  }

  .reminder-success-title {
    color: #122544;
    font-size: 45rpx;
    font-weight: 600;
    line-height: 1.12;
    letter-spacing: 1rpx;
    text-align: center;
  }

  .reminder-success-subtitle {
    margin-top: 16rpx;
    color: #7f8896;
    font-size: 20rpx;
    font-weight: 300;
    line-height: 1.3;
    text-align: center;
    transform: translateY(-6rpx);
  }

  .reminder-success-stats {
    width: 100%;
    margin-top: 35rpx;
    padding: 3rpx 24rpx 11rpx;
    border: 2rpx solid #dce4ee;
    border-radius: 18rpx;
    background-color: #f9fbfe;
    box-sizing: border-box;
  }

  .reminder-success-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 71rpx;
  }

  .reminder-success-row__label {
    color: #858d9c;
    font-size: 18rpx;
    font-weight: 300;
    line-height: 1.2;
  }

  .reminder-success-row__value {
    color: #15243c;
    font-size: 18rpx;
    font-weight: 600;
    line-height: 1.2;
    text-align: right;
  }

  .reminder-success-divider {
    height: 2rpx;
    background-color: #e1e8ef;
  }

  .reminder-success-action {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 80rpx;
    border-radius: 12rpx;
    font-size: 24rpx;
    font-weight: 500;
    line-height: 1;
    box-sizing: border-box;
  }

  .reminder-success-action--primary {
    gap: 20rpx;
    margin-top: 42rpx;
    color: #ffffff;
    background-color: #eb7239;
    box-shadow: 0 12rpx 23rpx rgba(235, 114, 57, 0.18);
  }

  .reminder-success-action--secondary {
    height: 76rpx;
    margin-top: 17rpx;
    border: 2rpx solid #d6e0ea;
    color: #2361bd;
    background-color: #ffffff;
  }
</style>
