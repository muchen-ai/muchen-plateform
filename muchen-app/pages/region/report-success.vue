<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f7f8fc' }">
    <report-success-prototype-canvas
      v-if="isPrototypeCanvas"
      @open-task-status="openTaskStatus"
    />
    <view v-else class="report-success-page">
      <view class="report-success-card">
        <view class="report-success-summary">
          <view class="report-success-summary__badge" aria-hidden="true">
            <view class="report-success-summary__mark">
              <uni-icons type="gear" size="115" color="#50b399" />
              <uni-icons
                class="report-success-summary__check"
                type="checkmarkempty"
                size="55"
                color="#50b399"
              />
            </view>
          </view>
          <view class="report-success-summary__title" role="heading" aria-level="1">
            {{ receipt.title }}
          </view>
          <text class="report-success-summary__subtitle">{{ receipt.subtitle }}</text>
        </view>

        <view class="report-success-details" aria-label="提交详情">
          <view v-for="detail in receipt.details" :key="detail.label" class="report-success-detail">
            <text class="report-success-detail__label">{{ detail.label }}</text>
            <text class="report-success-detail__value">{{ detail.value }}</text>
          </view>
        </view>

        <view class="report-success-workflow" aria-label="审核流程">
          <view v-for="(step, index) in receipt.steps" :key="step.id" class="report-success-step">
            <view class="report-success-step__rail" aria-hidden="true">
              <view v-if="step.state === 'complete'" class="report-success-step__complete">
                <uni-icons type="checkmarkempty" size="27" color="#ffffff" />
              </view>
              <uni-icons
                v-else
                type="circle"
                size="44"
                :color="step.state === 'current' ? '#265eea' : '#cbd6e2'"
              />
              <view
                v-if="index < receipt.steps.length - 1"
                class="report-success-step__connector"
              />
            </view>
            <view class="report-success-step__copy">
              <text class="report-success-step__title">{{ step.title }}</text>
              <text class="report-success-step__note">{{ step.note }}</text>
            </view>
          </view>
        </view>

        <button
          class="report-success-action"
          role="button"
          aria-label="查看任务状态"
          @tap="openTaskStatus"
        >
          <text>查看任务状态</text>
          <uni-icons type="arrowright" size="37" color="#ffffff" />
        </button>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createReportSuccessFixture } from '@/region/mock/report-success';
  import ReportSuccessPrototypeCanvas from '@/region/components/report-success-prototype-canvas.vue';

  const receipt = createReportSuccessFixture();
  const isPrototypeCanvas = ref(false);

  const openTaskStatus = () => {
    sheep.$router.go('/pages/region/reporting-tasks', {
      prototypeScene: 'submitted',
    });
  };

  onLoad((options = {}) => {
    isPrototypeCanvas.value =
      options?.prototypeVisual === '1' && options?.prototypeScene === 'success';
  });
</script>

<style lang="scss" scoped>
  .report-success-page {
    min-height: 1623rpx;
    box-sizing: border-box;
    padding: 119rpx 35rpx 120rpx;
    background: #f7f8fc;
    color: #12213d;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .report-success-card {
    height: 1384rpx;
    box-sizing: border-box;
    padding: 65rpx 38rpx 45rpx;
    border: 2rpx solid #dce4ee;
    border-radius: 29rpx;
    background: #ffffff;
    box-shadow: 0 25rpx 50rpx rgba(35, 61, 104, 0.12);
  }

  .report-success-summary {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .report-success-summary__badge {
    display: flex;
    width: 157rpx;
    height: 157rpx;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #ebf9f6;
  }

  .report-success-summary__mark {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .report-success-summary__check {
    position: absolute;
  }

  .report-success-summary__title {
    margin-top: 27rpx;
    color: #12213d;
    font-size: 43rpx;
    font-weight: 700;
    letter-spacing: 1rpx;
    line-height: 60rpx;
  }

  .report-success-summary__subtitle {
    color: #7b8492;
    font-size: 19rpx;
    line-height: 32rpx;
  }

  .report-success-details {
    height: 526rpx;
    box-sizing: border-box;
    margin-top: 35rpx;
    padding: 0 24rpx;
    border: 2rpx solid #dce4ec;
    border-radius: 18rpx;
    background: #fbfcfe;
  }

  .report-success-detail {
    display: flex;
    height: 73rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
    border-bottom: 2rpx solid #e5eaf0;
  }

  .report-success-detail:last-child {
    height: 82rpx;
    border-bottom: 0;
  }

  .report-success-detail:first-child {
    height: 80rpx;
  }

  .report-success-detail:nth-child(2),
  .report-success-detail:nth-child(5) {
    height: 72rpx;
  }

  .report-success-detail__label {
    flex: none;
    color: #7b8491;
    font-size: 17rpx;
    line-height: 26rpx;
  }

  .report-success-detail__value {
    min-width: 0;
    overflow: hidden;
    color: #14213c;
    font-size: 17rpx;
    font-weight: 650;
    letter-spacing: 0.3rpx;
    line-height: 28rpx;
    text-align: right;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .report-success-workflow {
    height: 288rpx;
    margin-top: 28rpx;
  }

  .report-success-step {
    display: flex;
    height: 96rpx;
  }

  .report-success-step__rail {
    position: relative;
    display: flex;
    width: 44rpx;
    flex: none;
    justify-content: flex-start;
  }

  .report-success-step__complete {
    display: flex;
    width: 39rpx;
    height: 39rpx;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: #50b399;
  }

  .report-success-step__connector {
    position: absolute;
    top: 39rpx;
    bottom: 0;
    left: 18rpx;
    width: 3rpx;
    background: #dbe2eb;
  }

  .report-success-step__copy {
    display: flex;
    flex-direction: column;
    margin-left: 16rpx;
    padding-top: 1rpx;
  }

  .report-success-step__title {
    color: #14213c;
    font-size: 19rpx;
    font-weight: 650;
    line-height: 27rpx;
  }

  .report-success-step__note {
    color: #818a97;
    font-size: 16rpx;
    line-height: 25rpx;
  }

  .report-success-action {
    display: flex;
    width: 600rpx;
    height: 80rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    gap: 13rpx;
    margin: 37rpx 0 0;
    border: 0;
    border-radius: 12rpx;
    background: #285cf0;
    box-shadow: 0 13rpx 26rpx rgba(31, 89, 225, 0.18);
    color: #ffffff;
    font-size: 24rpx;
    font-weight: 500;
    letter-spacing: 1rpx;
    line-height: 80rpx;
  }
</style>
