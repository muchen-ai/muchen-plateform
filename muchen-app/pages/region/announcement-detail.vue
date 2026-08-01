<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#fafbff' }">
    <announcement-detail-prototype-canvas
      v-if="isPrototypeCanvas"
      @back="goBack"
      @open-tasks="openReportingTasks"
    />
    <view v-else class="announcement-detail-page">
      <view class="announcement-header">
        <view
          class="announcement-header__back"
          role="button"
          tabindex="0"
          aria-label="返回"
          @tap="goBack"
          @keydown.enter.stop.prevent="goBack"
          @keydown.space.stop.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="46" color="#10213c" />
        </view>
        <text class="announcement-header__title">公告详情</text>
      </view>

      <main class="announcement-main">
        <view class="announcement-article">
          <view class="announcement-article__tag">{{ announcement.category }}</view>
          <text class="announcement-article__title">{{ announcement.title }}</text>

          <view class="announcement-article__meta">
            <text>来源： {{ announcement.source }}</text>
            <text>{{ announcement.publishedAt }}</text>
          </view>

          <view class="announcement-stats">
            <view
              v-for="stat in announcement.stats"
              :key="stat.key"
              class="announcement-stat"
            >
              <uni-icons
                class="announcement-stat__icon"
                :type="stat.icon"
                size="44"
                color="#2863ee"
              />
              <view class="announcement-stat__copy">
                <text class="announcement-stat__label">{{ stat.label }}</text>
                <text class="announcement-stat__value">{{ stat.value }}</text>
              </view>
            </view>
          </view>

          <text class="announcement-article__introduction">
            {{ announcement.introduction }}
          </text>

          <section
            v-for="section in announcement.sections"
            :key="section.title"
            class="announcement-section"
          >
            <text class="announcement-section__title">{{ section.title }}</text>
            <text class="announcement-section__content">{{ section.content }}</text>
          </section>

          <view class="announcement-warning">
            <uni-icons type="info" size="37" color="#9d522e" />
            <text>{{ announcement.warning }}</text>
          </view>

          <view
            class="announcement-action"
            role="button"
            tabindex="0"
            @tap="openReportingTasks"
            @keydown.enter.stop.prevent="openReportingTasks"
            @keydown.space.stop.prevent="openReportingTasks"
          >
            <text>查看我的任务</text>
            <uni-icons type="arrowright" size="38" color="#ffffff" />
          </view>
        </view>
      </main>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createReportingDeadlineAnnouncementFixture } from '@/region/mock/announcement-detail';
  import AnnouncementDetailPrototypeCanvas from '@/region/components/announcement-detail-prototype-canvas.vue';

  const announcement = ref(createReportingDeadlineAnnouncementFixture());
  const isPrototypeVisual = ref(false);
  const isPrototypeCanvas = computed(() => isPrototypeVisual.value);

  const goBack = () => sheep.$router.back();
  const openReportingTasks = () => {
    sheep.$router.go('/pages/region/reporting-tasks', { prototypeScene: 'pending' });
  };

  onLoad((options = {}) => {
    isPrototypeVisual.value = options.prototypeVisual === '1';
  });
</script>

<style lang="scss" scoped>
  .announcement-detail-page {
    min-height: 1623rpx;
    box-sizing: border-box;
    background: #fafbff;
    color: #10213c;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }

  .announcement-header {
    position: relative;
    display: flex;
    height: 117rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e6e8ed;
    background: #fff;
  }

  .announcement-header__back {
    position: absolute;
    left: 33rpx;
    display: flex;
    width: 54rpx;
    height: 64rpx;
    align-items: center;
    justify-content: flex-start;
  }

  .announcement-header__title {
    color: #10213c;
    font-size: 31rpx;
    font-weight: 600;
    letter-spacing: 1rpx;
    line-height: 42rpx;
    transform: translate(-34rpx, 2rpx);
  }

  .announcement-main {
    padding-bottom: 66rpx;
    background: #fff;
  }

  .announcement-article {
    display: block;
    padding: 45rpx 32rpx 0;
  }

  .announcement-article__tag {
    display: flex;
    width: fit-content;
    height: 37rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    padding: 0 13rpx;
    border: 2rpx solid #f0d8c8;
    border-radius: 20rpx;
    background: #fffaf6;
    color: #b65d32;
    font-size: 20px;
    font-weight: 600;
    line-height: 1;
  }

  .announcement-article__title {
    display: block;
    margin-top: 20rpx;
    color: #10213c;
    font-size: 46.6px;
    font-weight: 600;
    letter-spacing: 0.72px;
    line-height: 62rpx;
    text-shadow: 0 0.4px 0 currentColor;
  }

  .announcement-article__meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 20rpx;
    color: #9a9fa8;
    font-size: 19.7px;
    letter-spacing: 0.1px;
    line-height: 28rpx;
  }

  .announcement-article__meta text:first-child {
    transform: translateY(-2px);
  }

  .announcement-article__meta text:last-child {
    transform: translate(-2px, -3px);
  }

  .announcement-stats {
    display: grid;
    margin-right: 1px;
    margin-left: 1px;
    margin-top: 36rpx;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14rpx;
  }

  .announcement-stat {
    display: flex;
    height: 96rpx;
    box-sizing: border-box;
    align-items: center;
    gap: 13rpx;
    padding: 0 12rpx;
    border: 2rpx solid #e2e7eb;
    border-radius: 16rpx;
    background: #fafbff;
  }

  .announcement-stat__copy {
    display: flex;
    min-width: 0;
    flex-direction: column;
    transform: translateY(-2px);
  }

  .announcement-stat__icon {
    transform: translateY(0);
  }

  .announcement-stat__label,
  .announcement-stat__value {
    display: block;
  }

  .announcement-stat__label {
    color: #8e949e;
    font-size: 15.6px;
    line-height: 23rpx;
  }

  .announcement-stat__value {
    color: #10213c;
    font-size: 18.1px;
    font-weight: 650;
    letter-spacing: 0.5rpx;
    line-height: 17rpx;
    white-space: pre-line;
  }

  .announcement-article__introduction,
  .announcement-section__content {
    display: block;
    color: #37455c;
    font-size: 22.8rpx;
    letter-spacing: 0.2rpx;
    line-height: 43rpx;
    text-align: justify;
    text-justify: inter-character;
  }

  .announcement-article__introduction {
    margin-top: 32rpx;
  }

  .announcement-section {
    display: block;
    margin-top: 40rpx;
  }

  .announcement-section__title {
    display: block;
    color: #10213c;
    font-size: 34.85px;
    font-weight: 600;
    letter-spacing: 0.05px;
    line-height: 44rpx;
  }

  .announcement-section__content {
    margin-top: 28rpx;
  }

  .announcement-section:nth-of-type(1) .announcement-section__title {
    transform: translateY(1px);
  }

  .announcement-section:nth-of-type(1) .announcement-section__content {
    transform: translateY(-2px);
  }

  .announcement-section:nth-of-type(2) .announcement-section__title {
    transform: translateY(-2px);
  }

  .announcement-section:nth-of-type(2) .announcement-section__content {
    font-size: 22.8342rpx;
    letter-spacing: 0.09676rpx;
    transform: translateY(-4px);
  }

  .announcement-warning {
    display: flex;
    min-height: 76rpx;
    box-sizing: border-box;
    align-items: center;
    gap: 17rpx;
    margin-top: 31rpx;
    padding: 13rpx 23rpx;
    border-radius: 14rpx;
    background: #fdf5ea;
    color: #955333;
    font-size: 19.7px;
    line-height: 30rpx;
    transform: translateY(-8px);
  }

  .announcement-action {
    display: flex;
    width: 100%;
    height: 81rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    gap: 17rpx;
    margin-top: 31rpx;
    border: 0;
    border-radius: 13rpx;
    background: #2353f3;
    box-shadow: 0 14rpx 24rpx rgba(37, 84, 232, 0.12);
    color: #fff;
    font-size: 29px;
    font-weight: 600;
    letter-spacing: -0.1px;
    line-height: 1;
    transform: translateY(-1px);
  }

</style>
