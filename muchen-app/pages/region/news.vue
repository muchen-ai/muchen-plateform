<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f8f9fd' }">
    <news-feed-prototype-canvas
      v-if="isPrototypeCanvas"
      @back="goBack"
      @select-category="selectCategory"
      @open-featured="openFeatured"
      @open-record="openRecord"
    />
    <view v-else class="news-page">
      <view class="news-header">
        <view
          class="news-header__back"
          role="button"
          tabindex="0"
          aria-label="返回"
          @tap="goBack"
          @keydown.enter.prevent="goBack"
          @keydown.space.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="46" color="#10213c" />
        </view>
        <view class="news-header__copy">
          <text class="news-header__title">新闻动态</text>
          <text class="news-header__subtitle">掌握全市数据工作与经济动态</text>
        </view>
      </view>

      <view class="news-content">
        <view class="news-tabs" role="tablist" aria-label="新闻分类">
          <view
            v-for="category in fixture.categories"
            :key="category"
            class="news-tab"
            :class="{ 'is-active': activeCategory === category }"
            role="tab"
            :aria-label="category"
            tabindex="0"
            :aria-selected="activeCategory === category"
            @tap="selectCategory(category)"
            @keydown.enter.prevent="selectCategory(category)"
            @keydown.space.prevent="selectCategory(category)"
          >
            {{ category }}
          </view>
        </view>

        <view
          v-if="showFeatured"
          class="news-featured"
          role="button"
          tabindex="0"
          :aria-label="`查看头条：${fixture.featured.title}`"
          @tap="openNews(fixture.featured)"
          @keydown.enter.prevent="openNews(fixture.featured)"
          @keydown.space.prevent="openNews(fixture.featured)"
        >
          <view class="news-featured__media">
            <image
              class="news-featured__image"
              :src="fixture.featured.image"
              mode="aspectFill"
              aria-label="智能制造工厂工业机器人生产线"
            />
            <view class="news-featured__badge">{{ fixture.featured.badge }}</view>
          </view>
          <view class="news-featured__body">
            <text class="news-featured__title">{{ fixture.featured.title }}</text>
            <text class="news-featured__summary">{{ fixture.featured.summary }}</text>
            <text class="news-featured__meta">
              {{ fixture.featured.publishedAt }} · {{ fixture.featured.source }}
            </text>
          </view>
        </view>

        <view v-if="visibleRecords.length" class="news-list">
          <view
            v-for="record in visibleRecords"
            :key="record.id"
            class="news-row"
            role="button"
            tabindex="0"
            :aria-label="`查看新闻：${record.title}`"
            @tap="openNews(record)"
            @keydown.enter.prevent="openNews(record)"
            @keydown.space.prevent="openNews(record)"
          >
            <view class="news-row__copy">
              <text class="news-row__tag" :class="`is-${record.tone}`">{{ record.tag }}</text>
              <text class="news-row__title">{{ record.title }}</text>
              <text class="news-row__date">{{ record.publishedAt }}</text>
            </view>
            <view class="news-row__arrow" aria-hidden="true">
              <uni-icons type="right" size="27" color="#10213c" />
            </view>
          </view>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createNewsFeedFixture } from '@/region/mock/news';
  import NewsFeedPrototypeCanvas from '@/region/components/news-feed-prototype-canvas.vue';

  const fixture = createNewsFeedFixture();
  const activeCategory = ref('全部');
  const isPrototypeVisual = ref(false);
  const isPrototypeCanvas = computed(
    () => isPrototypeVisual.value && activeCategory.value === '全部',
  );

  const showFeatured = computed(
    () => activeCategory.value === '全部' || activeCategory.value === fixture.featured.category,
  );
  const visibleRecords = computed(() =>
    activeCategory.value === '全部'
      ? fixture.records
      : fixture.records.filter((record) => record.category === activeCategory.value),
  );

  const selectCategory = (category) => {
    activeCategory.value = category;
  };

  const openNews = (item) => {
    sheep.$router.go(item.target || '/pages/region/news-detail', {
      newsId: item.id,
      prototypeScene: item.scene,
    });
  };

  const openFeatured = () => openNews(fixture.featured);
  const openRecord = (recordId) => {
    const item = fixture.records.find((record) => record.id === `news-${recordId}`);
    if (item) openNews(item);
  };

  const goBack = () => sheep.$router.back();

  onLoad((options = {}) => {
    isPrototypeVisual.value = options.prototypeVisual === '1';
  });
</script>

<style lang="scss" scoped>
  .news-page {
    min-height: 1708rpx;
    box-sizing: border-box;
    background: #f8f9fd;
    color: #10213c;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  }

  .news-header {
    position: relative;
    display: flex;
    height: 118rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e7e8ec;
    background: #fff;
  }

  .news-header__back {
    position: absolute;
    left: 33rpx;
    display: flex;
    width: 54rpx;
    height: 64rpx;
    align-items: center;
    justify-content: flex-start;
  }

  .news-header__back:focus-visible,
  .news-tab:focus-visible,
  .news-featured:focus-visible,
  .news-row:focus-visible {
    outline: 3rpx solid #1768eb;
    outline-offset: -3rpx;
  }

  .news-header__copy {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    transform: translate(-33.4rpx, 0.9rpx);
  }

  .news-header__title {
    position: relative;
    top: 0.9rpx;
    font-size: 31.2rpx;
    font-weight: 650;
    letter-spacing: 1rpx;
    line-height: 42.2rpx;
  }

  .news-header__subtitle {
    margin-top: 4.4rpx;
    color: #808793;
    font-size: 18.9rpx;
    line-height: 28rpx;
  }

  .news-content {
    padding: 27rpx 23rpx 54rpx;
  }

  .news-tabs {
    display: flex;
    align-items: center;
    gap: 14rpx;
    margin-left: 1rpx;
  }

  .news-tab {
    position: relative;
    top: 1.75rpx;
    display: flex;
    height: 56rpx;
    min-width: 78rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    padding: 0 21.1rpx;
    border: 2rpx solid #dce1e9;
    border-radius: 30rpx;
    background: #fff;
    color: #7e8590;
    font-size: 17.15rpx;
    line-height: 1;
    white-space: nowrap;
  }

  .news-tab:first-child {
    padding-right: 20.2rpx;
    padding-left: 20.2rpx;
  }

  .news-tab.is-active {
    border-color: #1768eb;
    color: #1768eb;
    font-weight: 600;
  }

  .news-featured {
    margin-top: 24rpx;
    overflow: hidden;
    border: 2rpx solid #dce2ea;
    border-radius: 22rpx;
    background: #fff;
    box-shadow: 0 3rpx 12rpx rgba(34, 62, 100, 0.035);
  }

  .news-featured__media {
    position: relative;
    height: 334rpx;
    overflow: hidden;
    background: #dce9f4;
  }

  .news-featured__image {
    display: block;
    width: 100%;
    height: 100%;
  }

  .news-featured__badge {
    position: absolute;
    bottom: 8rpx;
    left: 24rpx;
    display: flex;
    height: 34rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 12rpx;
    border: 2rpx solid #f29a91;
    border-radius: 5rpx;
    background: #fff;
    color: #df544c;
    font-size: 17rpx;
    font-weight: 600;
  }

  .news-featured__body {
    display: flex;
    height: 184rpx;
    box-sizing: border-box;
    flex-direction: column;
    padding: 35rpx 25rpx 22rpx;
  }

  .news-featured__title {
    position: relative;
    top: 0.9rpx;
    color: #10213c;
    font-size: 30.1rpx;
    font-weight: 500;
    letter-spacing: 0.5rpx;
    line-height: 40rpx;
    white-space: nowrap;
  }

  .news-featured__summary {
    position: relative;
    top: -1.75rpx;
    margin-top: 11rpx;
    color: #59677c;
    font-size: 19rpx;
    line-height: 30rpx;
  }

  .news-featured__meta {
    position: relative;
    top: -0.9rpx;
    margin-top: 22rpx;
    color: #a2a7af;
    font-size: 15rpx;
    font-weight: 300;
    letter-spacing: 0;
    line-height: 24rpx;
  }

  .news-list {
    margin-top: 24rpx;
    overflow: hidden;
    border: 1rpx solid #dce2ea;
    border-radius: 22rpx;
    background: #fff;
    box-shadow: 0 3rpx 12rpx rgba(34, 62, 100, 0.025);
  }

  .news-row {
    position: relative;
    display: flex;
    height: 176rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 27rpx 22rpx 22rpx 24rpx;
    border-bottom: 2rpx solid #e3e8ed;
  }

  .news-row:last-child {
    border-bottom: 0;
  }

  .news-row__copy {
    display: flex;
    min-width: 0;
    flex: 1;
    align-self: stretch;
    flex-direction: column;
  }

  .news-row__tag {
    display: flex;
    width: fit-content;
    height: 40.45rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 14rpx;
    border: 2rpx solid #cbdaf3;
    border-radius: 19rpx;
    background: #f6f8ff;
    color: #1768e8;
    font-size: 17rpx;
    font-weight: 600;
    line-height: 1;
  }

  .news-row__tag.is-orange {
    border-color: #f1d7c7;
    background: #fff7f1;
    color: #c56636;
  }

  .news-row__title {
    position: relative;
    top: 0.9rpx;
    max-width: 615rpx;
    margin-top: 10.55rpx;
    overflow: hidden;
    color: #10213c;
    font-size: 20.93rpx;
    font-weight: 500;
    letter-spacing: 0.15rpx;
    line-height: 33rpx;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .news-row__date {
    margin-top: 20rpx;
    color: #a2a7af;
    font-size: 15rpx;
    letter-spacing: 0.3rpx;
    line-height: 24rpx;
  }

  .news-row__arrow {
    display: flex;
    width: 34rpx;
    flex: none;
    align-items: center;
    justify-content: flex-end;
    margin-left: 10rpx;
  }
</style>
