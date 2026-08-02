<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f9fafe' }">
    <ai-sources-prototype-canvas
      v-if="isPrototypeCanvas"
      @go-back="goBack"
      @open-source="openSourceById"
    />
    <view v-else class="ai-sources-page">
      <header class="ai-sources-header">
        <view
          class="ai-sources-header__back"
          role="button"
          tabindex="0"
          aria-label="返回"
          @tap="goBack"
          @keydown.enter.stop.prevent="goBack"
          @keydown.space.stop.prevent="goBack"
          @keyup.space.stop.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="54" color="#071b3f" />
        </view>

        <view class="ai-sources-heading">
          <text class="ai-sources-heading__title">{{ fixture.header.title }}</text>
          <text class="ai-sources-heading__subtitle">{{ fixture.header.subtitle }}</text>
        </view>

        <text class="ai-sources-header__confidence">{{ fixture.header.confidence }}</text>
      </header>

      <main class="ai-sources-main">
        <section class="ai-sources-summary">
          <text class="ai-sources-summary__icon cicon-safe-check-o" aria-hidden="true"></text>
          <view class="ai-sources-summary__body">
            <text class="ai-sources-summary__title">{{ fixture.summary.title }}</text>
            <text class="ai-sources-summary__subtitle">{{ fixture.summary.subtitle }}</text>
          </view>
        </section>

        <section class="ai-sources-list">
          <view
            v-for="source in fixture.sources"
            :key="source.id"
            class="ai-source-row"
            :class="`is-${source.type}`"
            role="button"
            tabindex="0"
            :aria-label="`查看依据 ${source.title}`"
            @tap="openSource(source)"
            @keydown.enter.stop.prevent="openSource(source)"
            @keydown.space.stop.prevent="openSource(source)"
            @keyup.space.stop.prevent="openSource(source)"
          >
            <view class="ai-source-row__icon">
              <text :class="source.iconClass" aria-hidden="true"></text>
            </view>
            <view class="ai-source-row__body">
              <text class="ai-source-row__type">{{ source.typeLabel }}</text>
              <text class="ai-source-row__title">{{ source.title }}</text>
              <text class="ai-source-row__meta">{{ source.meta }}</text>
              <text class="ai-source-row__match">{{ source.match }}</text>
            </view>
            <uni-icons type="right" size="43" color="#071b3f" />
          </view>
        </section>

        <section class="ai-sources-notice">
          <text class="ai-sources-notice__icon cicon-lock-o" aria-hidden="true"></text>
          <view class="ai-sources-notice__body">
            <text class="ai-sources-notice__title">{{ fixture.notice.title }}</text>
            <text class="ai-sources-notice__description">{{ fixture.notice.description }}</text>
          </view>
        </section>
      </main>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, ref, shallowRef } from 'vue';
  import { onLoad } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createAiSourcesFixture } from '@/region/mock/ai-sources';
  import AiSourcesPrototypeCanvas from '@/region/components/ai-sources-prototype-canvas.vue';

  const fixture = shallowRef(createAiSourcesFixture());
  const isPrototypeVisual = ref(false);
  const isPrototypeCanvas = computed(
    () =>
      isPrototypeVisual.value &&
      fixture.value.scene === 'indicator' &&
      !fixture.value.focusSourceId,
  );

  const goBack = () => {
    sheep.$router.go('/pages/region/ai-chat', {
      prototypeScene: 'indicator-answer',
    });
  };

  const openSource = (source) => {
    sheep.$router.go(source.destination.path, source.destination.query);
  };

  const openSourceById = (sourceId) => {
    const source = fixture.value.sources.find((item) => item.id === sourceId);
    if (source) openSource(source);
  };

  onLoad((options = {}) => {
    fixture.value = createAiSourcesFixture(options);
    isPrototypeVisual.value = options?.prototypeVisual === '1';
  });
</script>

<style lang="scss" scoped>
  .ai-sources-page {
    min-height: 1845px;
    background: #f9fafe;
    color: #071b3f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }

  .ai-sources-header {
    position: relative;
    display: flex;
    height: 117rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e2e7ef;
    background: #ffffff;
  }

  .ai-sources-header__back {
    position: absolute;
    left: 32rpx;
    display: flex;
    width: 58rpx;
    height: 58rpx;
    align-items: center;
  }

  .ai-sources-heading {
    display: flex;
    align-items: center;
    flex-direction: column;
    transform: translate(-34rpx, 3rpx);
  }

  .ai-sources-heading__title {
    color: #15213a;
    font-size: 32.5rpx;
    font-weight: 800;
    line-height: 40rpx;
  }

  .ai-sources-heading__subtitle {
    margin-top: 4rpx;
    color: #7c808a;
    font-size: 19rpx;
    line-height: 27rpx;
  }

  .ai-sources-header__confidence {
    position: absolute;
    right: 24rpx;
    top: 38rpx;
    height: 38rpx;
    box-sizing: border-box;
    padding: 0 15rpx;
    border: 2rpx solid #cce7de;
    border-radius: 21rpx;
    background: #f0faf7;
    color: #398b75;
    font-size: 17rpx;
    font-weight: 700;
    line-height: 34rpx;
  }

  .ai-sources-main {
    padding: 29rpx 24rpx 58rpx;
  }

  .ai-sources-summary {
    display: flex;
    height: 127rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 22rpx;
    border: 2rpx solid #cfe5de;
    border-radius: 22rpx;
    background: #f1faf7;
  }

  .ai-sources-summary__icon {
    flex: 0 0 auto;
    color: #51b59c;
    font-size: 73rpx;
    line-height: 1;
  }

  .ai-sources-summary__body {
    display: flex;
    min-width: 0;
    flex-direction: column;
    margin-left: 18rpx;
    transform: translate(3rpx, 3rpx);
  }

  .ai-sources-summary__title {
    color: #15213a;
    font-size: 23rpx;
    font-weight: 800;
    line-height: 31rpx;
  }

  .ai-sources-summary__subtitle {
    margin-top: 6rpx;
    color: #7c808a;
    font-size: 15.5rpx;
    line-height: 24rpx;
    transform: translateY(-1rpx);
  }

  .ai-sources-list {
    overflow: hidden;
    margin-top: 23rpx;
    border: 2rpx solid #dbe4ed;
    border-radius: 22rpx;
    background: #ffffff;
    box-shadow: 0 4rpx 15rpx rgba(38, 68, 103, 0.04);
  }

  .ai-source-row {
    display: flex;
    height: 179.4rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 13rpx 0 20rpx;
    border-bottom: 2rpx solid #e1e7ee;
  }

  .ai-source-row:last-child {
    border-bottom: 0;
  }

  .ai-source-row__icon {
    display: flex;
    width: 69rpx;
    height: 69rpx;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    border-radius: 20rpx;
    background: #eef5ff;
    color: #2f67e8;
    font-size: 38rpx;
    line-height: 1;
  }

  .ai-source-row.is-policy .ai-source-row__icon {
    background: #f3efff;
    color: #745de0;
  }

  .ai-source-row__body {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    align-items: flex-start;
    margin: 0 18rpx 0 21rpx;
    transform: translateY(-0.875rpx);
  }

  .ai-source-row__type {
    display: inline-flex;
    height: 38rpx;
    box-sizing: border-box;
    align-items: center;
    padding: 0 13.5rpx;
    border: 2rpx solid #cbd9f8;
    border-radius: 19rpx;
    background: #f5f8ff;
    color: #2f67e8;
    font-size: 17rpx;
    font-weight: 800;
    line-height: 34rpx;
    transform: translateY(1.75rpx);
  }

  .ai-source-row.is-policy .ai-source-row__type {
    border-color: #d8cff7;
    background: #faf8ff;
    color: #735cdf;
  }

  .ai-source-row__title {
    overflow: hidden;
    max-width: 100%;
    margin-top: 8rpx;
    color: #15213a;
    font-size: 19rpx;
    font-weight: 400;
    line-height: 26rpx;
    text-overflow: ellipsis;
    transform: translateY(2rpx);
    white-space: nowrap;
  }

  .ai-source-row__meta,
  .ai-source-row__match {
    color: #7c808a;
    font-size: 15rpx;
    line-height: 22rpx;
  }

  .ai-source-row__meta {
    margin-top: 4rpx;
    transform: translateY(2rpx);
  }

  .ai-source-row__match {
    margin-top: 10rpx;
    transform: translateY(4rpx);
  }

  .ai-sources-notice {
    display: flex;
    min-height: 117rpx;
    box-sizing: border-box;
    align-items: center;
    margin-top: 25rpx;
    padding: 22rpx 18rpx;
    border: 2rpx solid #dbe4ed;
    border-radius: 22rpx;
    background: #f8faff;
  }

  .ai-sources-notice__icon {
    flex: 0 0 auto;
    color: #2f67e8;
    font-size: 42rpx;
    line-height: 1;
  }

  .ai-sources-notice__body {
    display: flex;
    min-width: 0;
    flex-direction: column;
    margin-left: 18rpx;
    transform: translate(-1rpx, 2.25rpx);
  }

  .ai-sources-notice__title {
    color: #15213a;
    font-size: 19rpx;
    font-weight: 700;
    line-height: 26rpx;
  }

  .ai-sources-notice__description {
    margin-top: 7rpx;
    color: #7c808a;
    font-size: 15.3rpx;
    line-height: 24rpx;
  }
</style>
