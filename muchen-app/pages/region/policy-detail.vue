<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#fafbff' }">
    <policy-detail-prototype-canvas v-if="isPrototypeCanvas" @go-back="goBack" />
    <view v-else class="policy-page">
      <view class="policy-header">
        <view
          class="policy-header__back"
          role="button"
          tabindex="0"
          aria-label="返回"
          data-key-action="header-back"
          @tap="goBack"
          @keydown.enter.stop.prevent="goBack"
          @keydown.space.stop.prevent="goBack"
        >
          <uni-icons type="arrowthinleft" size="56" color="#071b3f" />
        </view>
        <view class="policy-header__title">
          <text class="policy-header__name">政策原文</text>
          <text class="policy-header__subtitle">知识库来源详情</text>
        </view>
      </view>

      <main class="policy-main">
        <section class="policy-card policy-summary">
          <view class="policy-summary__icon">
            <text class="policy-glyph cicon-file-text-o"></text>
          </view>
          <view class="policy-summary__body">
            <text class="policy-summary__status">{{ fixture.status }}</text>
            <text class="policy-summary__title">{{ fixture.title }}</text>
            <text class="policy-summary__issuer">{{ fixture.issuer }}</text>
          </view>
        </section>

        <section class="policy-card policy-meta">
          <view v-for="row in fixture.metadata" :key="row.label" class="policy-meta__row">
            <text>{{ row.label }}</text>
            <text>{{ row.value }}</text>
          </view>
        </section>

        <section class="policy-card policy-hit">
          <view class="policy-section-head">
            <view class="policy-section-head__title">
              <text class="policy-doc-glyph cicon-file-o"></text>
              <text>命中段落</text>
            </view>
            <text class="policy-section-head__badge">{{ fixture.hitArticle }}</text>
          </view>
          <text class="policy-hit__copy">{{ fixture.hitText }}</text>
          <view class="policy-divider"></view>
          <text class="policy-hit__location">{{ fixture.quoteLocation }}</text>
        </section>

        <section class="policy-card policy-related">
          <view class="policy-section-head">
            <view class="policy-section-head__title">
              <text class="policy-doc-glyph cicon-file-o"></text>
              <text>关联段落</text>
            </view>
            <text class="policy-section-head__badge">{{ fixture.relatedArticle }}</text>
          </view>
          <text class="policy-related__copy">{{ fixture.relatedText }}</text>
        </section>

        <view class="policy-note">
          <uni-icons type="info" size="36" color="#7e8997" />
          <text>{{ fixture.note }}</text>
        </view>

        <button
          class="policy-return"
          role="button"
          tabindex="0"
          aria-label="返回回答"
          data-key-action="return-answer"
          @tap="goBack"
          @keydown.enter.stop.prevent="goBack"
          @keydown.space.stop.prevent="goBack"
        >
          <text>返回回答</text>
          <uni-icons type="arrowthinleft" size="43" color="#ffffff" />
        </button>
      </main>
    </view>
  </s-layout>
</template>

<script setup>
  import { onLoad } from '@dcloudio/uni-app';
  import { onBeforeUnmount, onMounted, ref } from 'vue';
  import sheep from '@/sheep';
  import { createPolicyDetailFixture } from '@/region/mock/policy-detail';
  import PolicyDetailPrototypeCanvas from '@/region/components/policy-detail-prototype-canvas.vue';

  const fixture = ref(createPolicyDetailFixture());
  const isPrototypeCanvas = ref(false);

  onLoad((options = {}) => {
    fixture.value = createPolicyDetailFixture(options);
    isPrototypeCanvas.value =
      options?.prototypeVisual === '1' &&
      options?.prototypeScene === 'policy-source' &&
      (!Object.hasOwn(options, 'policyId') || options.policyId === 'data-sharing-rules-2026');
  });

  const goBack = () => {
    sheep.$router.go('/pages/region/ai-sources', { prototypeScene: 'policy-answer' });
  };

  const handleDocumentKeydown = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const action =
      typeof document === 'undefined'
        ? ''
        : document.activeElement?.getAttribute?.('data-key-action');
    if (action === 'header-back' || action === 'return-answer') {
      event.preventDefault();
      goBack();
    }
  };

  onMounted(() => {
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', handleDocumentKeydown);
    }
  });

  onBeforeUnmount(() => {
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', handleDocumentKeydown);
    }
  });
</script>

<style lang="scss" scoped>
  .policy-page {
    min-height: 1845px;
    background: #fafbff;
    color: #071b3f;
    font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }

  .policy-header {
    position: relative;
    display: flex;
    height: 117rpx;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border-bottom: 2rpx solid #e7e8ec;
    background: #ffffff;
  }

  .policy-header__back {
    position: absolute;
    left: 30rpx;
    top: 34rpx;
    display: flex;
    width: 51rpx;
    height: 51rpx;
    align-items: center;
  }

  .policy-header__title {
    display: flex;
    align-items: center;
    flex-direction: column;
    transform: translate(-34rpx, 2rpx);
  }

  .policy-header__name {
    font-size: 33rpx;
    font-weight: 800;
    line-height: 41rpx;
  }

  .policy-header__subtitle {
    margin-top: 5rpx;
    color: #8c96a4;
    font-size: 19rpx;
    line-height: 26rpx;
  }

  .policy-main {
    padding: 28rpx 23rpx 48rpx;
  }

  .policy-card {
    box-sizing: border-box;
    border: 2rpx solid #e0e4ec;
    border-radius: 19rpx;
    background: #ffffff;
  }

  .policy-summary {
    display: flex;
    height: 179rpx;
    align-items: flex-start;
    padding: 27rpx 27rpx;
  }

  .policy-summary__icon {
    display: flex;
    width: 88rpx;
    height: 88rpx;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    border-radius: 19rpx;
    background: #f0ebff;
    margin-top: 0;
  }

  .policy-glyph {
    color: #7562e5;
    font-size: 49rpx;
    line-height: 1;
  }

  .policy-summary__body {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    margin-top: 6rpx;
    margin-left: 22rpx;
  }

  .policy-summary__status,
  .policy-section-head__badge {
    display: inline-flex;
    width: fit-content;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    border: 2rpx solid #d9d0fb;
    border-radius: 25rpx;
    background: #f8f5ff;
    color: #6d55df;
    font-weight: 800;
  }

  .policy-summary__status {
    height: 40rpx;
    padding: 0 16rpx;
    font-size: 16rpx;
    line-height: 36rpx;
    transform: translate(0.879rpx, -2.638rpx);
  }

  .policy-summary__title {
    margin-top: 13rpx;
    color: #071b3f;
    font-size: 24.865rpx;
    font-weight: 800;
    line-height: 31rpx;
  }

  .policy-summary__issuer {
    margin-top: 11rpx;
    color: #8a929d;
    font-size: 15.343rpx;
    line-height: 21rpx;
    transform: translateY(0.879rpx);
  }

  .policy-meta {
    margin-top: 23rpx;
    padding: 0 23rpx;
    background-image: linear-gradient(#e3e7ec, #e3e7ec);
    background-position: center 6.155rpx;
    background-repeat: no-repeat;
    background-size: calc(100% - 46rpx) 2rpx;
  }

  .policy-meta__row {
    display: flex;
    height: 65rpx;
    align-items: center;
    justify-content: space-between;
    border-bottom: 2rpx solid #e3e7ec;
    color: #7d8794;
    font-size: 17rpx;
    line-height: 25rpx;
  }

  .policy-meta__row:last-child {
    border-bottom: 0;
    height: 71rpx;
  }

  .policy-meta__row:nth-child(1) {
    height: 73rpx;
  }

  .policy-meta__row:nth-child(1) text:first-child {
    transform: translate(0.879rpx, -1.759rpx);
  }

  .policy-meta__row:nth-child(2) text:first-child {
    transform: translateY(-4.88rpx);
  }

  .policy-meta__row:nth-child(3) text:first-child {
    transform: translateY(-2.242rpx);
  }

  .policy-meta__row:nth-child(4) text:first-child {
    transform: translateY(-6.119rpx);
  }

  .policy-meta__row text:last-child {
    color: #14233e;
    font-size: 17rpx;
  }

  .policy-meta__row:nth-child(1) text:last-child {
    transform: translate(-0.879rpx, -1.759rpx);
  }

  .policy-meta__row:nth-child(2) text:last-child {
    transform: translate(-0.879rpx, -7.518rpx);
  }

  .policy-meta__row:nth-child(3) text:last-child {
    transform: translate(-0.879rpx, -4.88rpx);
  }

  .policy-meta__row:nth-child(4) text:last-child {
    transform: translate(-0.879rpx, -8.757rpx);
  }

  .policy-hit,
  .policy-related {
    margin-top: 25rpx;
    padding-top: 27rpx;
    padding-bottom: 26rpx;
  }

  .policy-hit {
    height: 273rpx;
    margin-top: 23.04rpx;
    padding-right: 26.64rpx;
    padding-left: 26.64rpx;
    background: #f5f8ff;
  }

  .policy-related {
    height: 169rpx;
    margin-top: 24rpx;
    padding-right: 26.75rpx;
    padding-left: 26.75rpx;
  }

  .policy-section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .policy-section-head__title {
    display: flex;
    align-items: center;
    color: #071b3f;
    font-size: 21rpx;
    font-weight: 800;
    line-height: 29rpx;
  }

  .policy-hit .policy-section-head__title {
    gap: 13.36rpx;
  }

  .policy-related .policy-section-head__title {
    gap: 13.25rpx;
  }

  .policy-doc-glyph {
    color: #2f67e8;
    font-size: 33rpx;
    line-height: 1;
  }

  .policy-section-head__badge {
    min-width: 71rpx;
    height: 40rpx;
    padding: 0 13rpx;
    color: #2f67e8;
    border-color: #cbd9f7;
    background: #f7faff;
    font-size: 18rpx;
    line-height: 36rpx;
  }

  .policy-hit__copy,
  .policy-related__copy {
    display: block;
    margin-top: 27rpx;
    color: #536075;
    font-size: 19.1rpx;
    line-height: 34rpx;
  }

  .policy-hit__copy {
    margin-top: 17rpx;
    line-height: 34.15rpx;
  }

  .policy-related__copy {
    margin-top: 17rpx;
  }

  .policy-divider {
    height: 2rpx;
    margin-top: 18rpx;
    background: #dce5ef;
  }

  .policy-hit__location {
    display: block;
    margin-top: 18rpx;
    color: #8993a2;
    font-size: 15rpx;
    line-height: 22rpx;
  }

  .policy-note {
    display: flex;
    align-items: center;
    gap: 13rpx;
    margin: 44rpx 20rpx 0;
    color: #7e8997;
    font-size: 15rpx;
    line-height: 22rpx;
  }

  .policy-note text {
    transform: translateY(2rpx);
  }

  .policy-return {
    display: flex;
    height: 81rpx;
    align-items: center;
    justify-content: center;
    gap: 17rpx;
    width: 100%;
    margin-top: 47rpx;
    padding: 0;
    border: 0;
    border-radius: 11rpx;
    background: #2353f3;
    box-shadow: 0 14rpx 27rpx rgba(35, 83, 243, 0.18);
    color: #fff;
    font-size: 27rpx;
    font-weight: 800;
    line-height: 34rpx;
  }
</style>
