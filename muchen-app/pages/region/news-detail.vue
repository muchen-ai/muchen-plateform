<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#ffffff' }">
    <news-detail-prototype-canvas v-if="isPrototypeCanvas" @back="goBack" />
    <view v-else class="news-detail-page">
      <view class="news-detail-header">
        <view
          class="news-detail-header__back"
          aria-label="返回"
          role="button"
          tabindex="0"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="46" color="#10213c" />
        </view>
        <text class="news-detail-header__title">资讯详情</text>
      </view>

      <article class="news-article">
        <view class="news-article__tag">{{ article.category }}</view>
        <text class="news-article__title">
          <text
            v-for="(line, index) in article.titleLines"
            :key="line"
            class="news-article__title-line"
            :class="`is-line-${index + 1}`"
          >
            {{ line }}
          </text>
        </text>

        <view class="news-article__meta">
          <text>来源： {{ article.source }}</text>
          <text>{{ article.publishedAt }}</text>
        </view>

        <image
          class="news-article__image"
          :src="article.image"
          mode="scaleToFill"
          aria-label="智能制造工厂工业机器人生产线"
        />

        <view class="news-article__body">
          <text
            v-for="paragraph in article.paragraphs"
            :key="paragraph"
            class="news-article__paragraph"
          >
            {{ formatArticleCopy(paragraph) }}
          </text>

          <text class="news-article__section-title">{{ article.sectionTitle }}</text>

          <view class="news-article__tasks">
            <view v-for="(task, index) in article.tasks" :key="task" class="news-article__task">
              <text class="news-article__task-number">{{ index + 1 }}.</text>
              <text class="news-article__task-copy">{{ formatArticleCopy(task) }}</text>
            </view>
          </view>

          <view class="news-article__highlight">
            <text>{{ article.highlight }}</text>
          </view>

          <text class="news-article__closing">{{ article.closing }}</text>

          <view class="news-article__disclaimer">
            <uni-icons type="info" size="31" color="#445575" />
            <text>{{ formatArticleCopy(article.disclaimer) }}</text>
          </view>
        </view>
      </article>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createNewsDetailFixture } from '@/region/mock/news-detail';
  import NewsDetailPrototypeCanvas from '@/region/components/news-detail-prototype-canvas.vue';

  const article = ref(createNewsDetailFixture());
  const isPrototypeVisual = ref(false);
  const isPrototypeCanvas = computed(
    () => isPrototypeVisual.value && article.value.id === 'news-featured',
  );
  const formatArticleCopy = (value) => value.replace(/([，。、：])(?!$)/g, '$1 ');
  const goBack = () => sheep.$router.back();

  onLoad((options = {}) => {
    article.value = createNewsDetailFixture(options);
    isPrototypeVisual.value = options.prototypeVisual === '1';
  });
</script>

<style lang="scss" scoped>
  .news-detail-page {
    min-height: 1759rpx;
    box-sizing: border-box;
    background: #fff;
    color: #10213c;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .news-detail-header {
    position: relative;
    display: flex;
    height: 118rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e7e8ec;
    background: #fff;
  }

  .news-detail-header__back {
    position: absolute;
    left: 33rpx;
    display: flex;
    width: 54rpx;
    height: 64rpx;
    align-items: center;
    justify-content: flex-start;
  }

  .news-detail-header__back:focus-visible {
    border-radius: 8rpx;
    outline: 4rpx solid rgba(23, 104, 232, 0.45);
    outline-offset: 4rpx;
  }

  .news-detail-header__back :deep(.uni-icons) {
    font-size: 50px !important;
    transform: translate(-0.5px, -0.5px);
  }

  .news-detail-header__title {
    color: #10213c;
    font-size: 31.43rpx;
    font-weight: 500;
    letter-spacing: 0.44rpx;
    line-height: 42rpx;
    transform: translate(-34rpx, 2px);
    -webkit-text-stroke-width: 0.2px;
  }

  .news-article {
    display: block;
    padding: 43rpx 32rpx 66rpx;
  }

  .news-article__tag {
    display: flex;
    width: fit-content;
    height: 38rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    padding: 0 11rpx;
    border: 2rpx solid #cbdaf3;
    border-radius: 19rpx;
    background: #f6f8ff;
    color: #2a4cc2;
    font-size: 17.58rpx;
    font-weight: 400;
    letter-spacing: 0.88rpx;
    line-height: 1;
    transform: translateX(1px);
  }

  .news-article__title {
    display: block;
    margin-top: 19rpx;
    color: #1e263b;
    font-size: 41.3rpx;
    font-weight: 500;
    letter-spacing: 0;
    line-height: 63rpx;
  }

  .news-article__title-line {
    display: block;
    height: 63rpx;
    font-size: 41.05rpx;
    font-weight: 550;
    letter-spacing: 0.28rpx;
    line-height: 63rpx;
    transform: translate(0.5px, -0.5px);
    -webkit-font-smoothing: none;
    -webkit-text-stroke-width: 0.1px;
  }

  .news-article__title-line.is-line-2 {
    font-size: 41.52rpx;
    font-weight: 450;
    letter-spacing: -0.24rpx;
    transform: translate(0.25px, -0.5px);
    -webkit-font-smoothing: auto;
    -webkit-text-stroke-width: 0;
  }

  .news-article__meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 17rpx;
    color: #9a9fa8;
    font-size: 15.83rpx;
    font-weight: 250;
    letter-spacing: 0.44rpx;
    line-height: 28rpx;
    transform: translate(1px, 0.5px);
  }

  .news-article__meta > text {
    font-size: 16.27rpx;
    font-weight: 200;
    -webkit-text-stroke-width: 0;
  }

  .news-article__meta > text:first-child {
    letter-spacing: 0;
  }

  .news-article__meta > text:nth-child(2) {
    letter-spacing: 0.7rpx;
    transform: translate(-3.25px, -2px);
  }

  .news-article__image {
    display: block;
    width: 100%;
    height: 397rpx;
    margin-top: 23rpx;
    overflow: hidden;
    border-radius: 19rpx;
    box-shadow:
      0 -1px 0 rgba(50, 65, 80, 0.18),
      0 1px 0 rgba(50, 65, 80, 0.25);
  }

  .news-article__body {
    display: flex;
    flex-direction: column;
    margin-top: 62rpx;
  }

  .news-article__paragraph,
  .news-article__closing {
    display: block;
    color: #37455c;
    font-size: 22rpx;
    letter-spacing: 0;
    line-height: 44rpx;
  }

  .news-article__paragraph {
    color: #474750;
    letter-spacing: 0.97rpx;
    text-align: justify;
    text-justify: inter-character;
    transform: translate(0.75px, -0.5px);
    word-spacing: -8.79rpx;
    -webkit-font-smoothing: none;
    -webkit-text-stroke-width: 0.4px;
  }

  .news-article__paragraph:nth-child(2) {
    font-size: 22.33rpx;
    letter-spacing: 0.7rpx;
    word-spacing: -8.58rpx;
    -webkit-text-stroke-width: 0.1px;
  }

  .news-article__paragraph:first-child::first-line {
    letter-spacing: 0.88rpx;
    word-spacing: -7.47rpx;
  }

  .news-article__paragraph:nth-child(2)::first-line {
    letter-spacing: 1.06rpx;
    word-spacing: -9.23rpx;
  }

  .news-article__paragraph + .news-article__paragraph {
    margin-top: 25rpx;
  }

  .news-article__section-title {
    display: block;
    margin-top: 40rpx;
    color: #10213c;
    font-size: 30.11rpx;
    font-weight: 450;
    letter-spacing: 0.44rpx;
    line-height: 45rpx;
    transform: translate(0.75px, -1px);
    -webkit-font-smoothing: auto;
    -webkit-text-stroke-width: 0.1px;
  }

  .news-article__tasks {
    display: flex;
    flex-direction: column;
    margin-top: 14rpx;
    padding-left: 11rpx;
  }

  .news-article__task {
    display: flex;
    color: #444559;
    font-size: 20.22rpx;
    font-weight: 250;
    letter-spacing: 0.44rpx;
    line-height: 42rpx;
  }

  .news-article__task {
    -webkit-font-smoothing: none;
    -webkit-text-stroke-width: 0.3px;
  }

  .news-article__task:nth-child(1) {
    font-size: 20.31rpx;
    font-weight: 450;
    letter-spacing: 0.57rpx;
    transform: translate(0.5px, -0.5px);
    -webkit-text-stroke-width: 0;
  }

  .news-article__task:nth-child(2) {
    font-size: 20.31rpx;
    font-weight: 400;
    letter-spacing: 0.62rpx;
    transform: translateY(-1px);
    -webkit-text-stroke-width: 0;
  }

  .news-article__task:nth-child(3) {
    font-weight: 400;
    letter-spacing: 0.62rpx;
    transform: translate(0.25px, -0.5px);
    -webkit-text-stroke-width: 0;
  }

  .news-article__task-number {
    width: 27rpx;
    flex: none;
  }

  .news-article__task:nth-child(1) .news-article__task-number {
    transform: translateX(1.5px);
  }

  .news-article__task:nth-child(2) .news-article__task-number {
    transform: translate(1.5px, -0.5px);
  }

  .news-article__task:nth-child(3) .news-article__task-number {
    transform: translateX(0.25px);
  }

  .news-article__task-copy {
    white-space: nowrap;
  }

  .news-article__task:nth-child(2) .news-article__task-copy {
    font-size: 20.05rpx;
    letter-spacing: 0.88rpx;
    word-spacing: -7.03rpx;
  }

  .news-article__task:nth-child(3) .news-article__task-copy {
    letter-spacing: 0.62rpx;
    word-spacing: -6.15rpx;
  }

  .news-article__highlight {
    display: flex;
    min-height: 90rpx;
    box-sizing: border-box;
    align-items: center;
    margin-top: 34rpx;
    padding: 0 29rpx;
    border-left: 7rpx solid #2b6ef3;
    background: #f2f5fc;
    color: #314ba5;
    font-size: 23.34rpx;
    font-weight: 500;
    letter-spacing: -0.48rpx;
    line-height: 38rpx;
  }

  .news-article__closing {
    margin-top: 34rpx;
    font-size: 23.3rpx;
    font-weight: 400;
    letter-spacing: -0.44rpx;
    transform: translateX(0.75px);
  }

  .news-article__disclaimer {
    display: flex;
    height: 76rpx;
    box-sizing: border-box;
    align-items: center;
    gap: 18rpx;
    margin-top: 30rpx;
    padding: 0 23rpx;
    border-radius: 16rpx;
    background: #f5f6fa;
    color: #5d697d;
    font-size: 15.83rpx;
    font-weight: 250;
    letter-spacing: 0.88rpx;
    line-height: 28rpx;
  }

  .news-article__disclaimer > text:last-child {
    font-size: 15.48rpx;
    font-weight: 200;
    letter-spacing: 1.41rpx;
    transform: translate(4.5px, -0.5px);
    word-spacing: -1.98rpx;
    -webkit-font-smoothing: none;
    -webkit-text-stroke-width: 0;
  }

  .news-article__disclaimer :deep(.uni-icons) {
    font-size: 31px !important;
    color: #546870 !important;
    transform: translate(2px, -4px);
  }
</style>
