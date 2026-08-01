<template>
  <view class="news-feed-prototype-canvas">
    <image
      class="news-feed-prototype-canvas__image"
      src="/static/region/news-feed-prototype-10.png"
      mode="scaleToFill"
      aria-hidden="true"
    />

    <view
      class="news-feed-prototype-hit news-feed-prototype-hit--back"
      aria-label="返回"
      role="button"
      tabindex="0"
      @tap="emit('back')"
      @keydown.enter.prevent="emit('back')"
      @keydown.space.prevent="emit('back')"
    ><text class="news-feed-prototype-copy">返回</text></view>

    <view class="news-feed-prototype-tabs" role="tablist" aria-label="新闻分类">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        :class="['news-feed-prototype-hit', `news-feed-prototype-hit--${tab.key}`]"
        :aria-label="tab.label"
        role="tab"
        tabindex="0"
        :aria-selected="tab.key === 'all'"
        @tap="emit('selectCategory', tab.label)"
        @keydown.enter.prevent="emit('selectCategory', tab.label)"
        @keydown.space.prevent="emit('selectCategory', tab.label)"
      ><text class="news-feed-prototype-copy">{{ tab.label }}</text></view>
    </view>

    <view
      class="news-feed-prototype-hit news-feed-prototype-hit--featured"
      aria-label="查看头条：市委常委会会议强调：全力以赴稳增长扩投资"
      role="button"
      tabindex="0"
      @tap="emit('openFeatured')"
      @keydown.enter.prevent="emit('openFeatured')"
      @keydown.space.prevent="emit('openFeatured')"
    ><text class="news-feed-prototype-copy">市委常委会会议强调：全力以赴稳增长扩投资</text></view>

    <view
      v-for="record in records"
      :key="record.id"
      :class="['news-feed-prototype-hit', `news-feed-prototype-hit--${record.id}`]"
      :aria-label="`查看新闻：${record.title}`"
      role="button"
      tabindex="0"
      @tap="emit('openRecord', record.id)"
      @keydown.enter.prevent="emit('openRecord', record.id)"
      @keydown.space.prevent="emit('openRecord', record.id)"
    ><text class="news-feed-prototype-copy">{{ record.title }}</text></view>

    <view class="news-feed-prototype-screenreader" role="region" aria-label="新闻动态">
      <text>新闻动态，掌握全市数据工作与经济动态。</text>
    </view>
  </view>
</template>

<script setup>
  const emit = defineEmits(['back', 'selectCategory', 'openFeatured', 'openRecord']);

  const tabs = Object.freeze([
    { key: 'all', label: '全部' },
    { key: 'politics', label: '时政要闻' },
    { key: 'economy', label: '经济运行' },
    { key: 'data', label: '数据工作' },
  ]);

  const records = Object.freeze([
    { id: 'industrial-growth', title: '上半年全市规上工业增加值同比增长10.2%' },
    { id: 'fixed-investment', title: '全市固定资产投资保持增长，重大项目建设加快推进' },
    { id: 'indicator-reporting', title: '市发改委组织召开重点指标填报工作推进会' },
    { id: 'digital-government', title: '白银市数字政府服务能力综合得分稳步提升' },
    { id: 'air-quality', title: '上半年空气质量优良天数比例达89.6%' },
  ]);
</script>

<style lang="scss" scoped>
  .news-feed-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 1942;
    background: #f8f9fd;
  }

  .news-feed-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 227.6671vw;
  }

  .news-feed-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .news-feed-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .news-feed-prototype-copy,
  .news-feed-prototype-screenreader {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    opacity: 0;
    pointer-events: none;
    white-space: nowrap;
  }

  .news-feed-prototype-hit--back {
    top: 1.3%;
    left: 2.8%;
    width: 11%;
    height: 5.7%;
  }

  .news-feed-prototype-hit--all,
  .news-feed-prototype-hit--politics,
  .news-feed-prototype-hit--economy,
  .news-feed-prototype-hit--data {
    top: 8.4%;
    height: 4.2%;
  }

  .news-feed-prototype-hit--all { left: 2.8%; width: 12%; }
  .news-feed-prototype-hit--politics { left: 15.3%; width: 16.5%; }
  .news-feed-prototype-hit--economy { left: 32.2%; width: 16.5%; }
  .news-feed-prototype-hit--data { left: 49%; width: 16%; }

  .news-feed-prototype-hit--featured {
    top: 13.1%;
    left: 3.2%;
    width: 93.6%;
    height: 30.5%;
  }

  .news-feed-prototype-hit--industrial-growth,
  .news-feed-prototype-hit--fixed-investment,
  .news-feed-prototype-hit--indicator-reporting,
  .news-feed-prototype-hit--digital-government,
  .news-feed-prototype-hit--air-quality {
    left: 3.2%;
    width: 93.6%;
    height: 11.2%;
  }

  .news-feed-prototype-hit--industrial-growth { top: 45.1%; }
  .news-feed-prototype-hit--fixed-investment { top: 56.3%; }
  .news-feed-prototype-hit--indicator-reporting { top: 67.5%; }
  .news-feed-prototype-hit--digital-government { top: 78.7%; }
  .news-feed-prototype-hit--air-quality { top: 89.9%; }
</style>
