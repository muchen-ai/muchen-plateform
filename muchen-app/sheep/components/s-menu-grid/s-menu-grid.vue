<!-- 装修基础组件：宫格导航 -->
<template>
  <view :style="[bgStyle, { marginLeft: `${data.space || 0}px` }]">
    <view
      class="menu-grid"
      :class="{
        bordered: Boolean(data.border),
        'is-topic-card': data.variant === 'topic-card',
      }"
    >
      <view
        v-for="(item, index) in data.list"
        :key="index"
        class="menu-grid-item"
        :class="{
          'has-cover': Boolean(item.backgroundUrl),
          'is-topic-card': data.variant === 'topic-card',
        }"
        :style="[itemStyle, itemBackground(item)]"
        @tap="sheep.$router.go(item.url)"
      >
        <view class="grid-item-box ss-flex ss-flex-col ss-row-center ss-col-center">
          <view v-if="item.iconUrl || item.badge?.show" class="img-box">
            <view
              v-if="item.badge?.show"
              class="tag-box"
              :style="[{ background: item.badge.bgColor, color: item.badge.textColor }]"
            >
              {{ item.badge.text }}
            </view>
            <image
              v-if="item.iconUrl"
              class="menu-image"
              :src="sheep.$url.cdn(item.iconUrl)"
            ></image>
          </view>

          <view class="title-box ss-flex ss-flex-col ss-row-center ss-col-center">
            <view class="grid-text" :style="[{ color: item.titleColor }]">
              {{ item.title }}
            </view>
            <view class="grid-tip" :style="[{ color: item.subtitleColor }]">
              {{ item.subtitle }}
            </view>
          </view>

          <uni-icons
            v-if="data.variant === 'topic-card'"
            class="topic-card-arrow"
            type="right"
            size="14"
            color="#1769e8"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
  import sheep from '@/sheep';
  import { computed } from 'vue';

  const props = defineProps({
    // 装修数据
    data: {
      type: Object,
      default: () => ({}),
    },
    // 装修样式
    styles: {
      type: Object,
      default: () => ({}),
    },
  });
  // 设置背景样式
  const bgStyle = computed(() => {
    // 直接从 props.styles 解构
    const { bgType, bgImg, bgColor } = props.styles;

    // 根据 bgType 返回相应的样式
    return {
      background: bgType === 'img' ? `url(${bgImg}) no-repeat top center / 100% 100%` : bgColor,
    };
  });

  const safeColumn = computed(() => {
    const column = Number(props.data?.column || 1);
    return Math.min(Math.max(column, 1), 5);
  });

  const itemStyle = computed(() => ({
    width: `${100 / safeColumn.value}%`,
  }));

  const itemBackground = (item) => {
    if (!item?.backgroundUrl) return {};
    return {
      backgroundImage: `url(${sheep.$url.cdn(item.backgroundUrl)})`,
    };
  };
</script>

<style lang="scss" scoped>
  .menu-grid {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    box-sizing: border-box;
    overflow: hidden;

    &.bordered {
      border-left: 1px solid #d2d2d2;
      border-top: 1px solid #d2d2d2;

      .menu-grid-item {
        border-right: 1px solid #d2d2d2;
        border-bottom: 1px solid #d2d2d2;
      }
    }
  }

  .menu-grid-item {
    position: relative;
    min-height: 144rpx;
    padding: 24rpx 12rpx;
    box-sizing: border-box;

    &.has-cover {
      min-height: 176rpx;
      background-position: center;
      background-repeat: no-repeat;
      background-size: cover;

      &::before {
        position: absolute;
        inset: 0;
        background: rgba(4, 28, 67, 0.48);
        content: '';
      }

      .grid-item-box {
        position: relative;
        z-index: 1;
        align-items: flex-start;
        padding: 0 12rpx;
      }

      .title-box {
        align-items: flex-start;
      }

      .grid-text,
      .grid-tip {
        text-align: left;
      }
    }

    &.is-topic-card {
      overflow: hidden;
      background-position: right center;

      &::before {
        background: rgba(244, 248, 253, 0.75);
      }

      .grid-item-box {
        flex-direction: row;
        align-items: center;
        justify-content: flex-start;
        padding: 0;
      }

      .img-box {
        display: flex;
        width: 54rpx;
        height: 54rpx;
        flex: none;
        align-items: center;
        justify-content: center;
        margin-right: 12rpx;
        border-radius: 50%;
        background: #1769e8;
        box-shadow: 0 5rpx 12rpx rgba(23, 105, 232, 0.18);
      }

      .menu-image {
        width: 32rpx;
        height: 32rpx;
        filter: brightness(0) invert(1);
      }

      .title-box {
        min-width: 0;
        flex: 1;
        align-items: flex-start;
      }

      .grid-text,
      .grid-tip {
        text-align: left;
      }

      .topic-card-arrow {
        flex: none;
        margin-left: 5rpx;
      }
    }
  }

  .menu-image {
    width: 24px;
    height: 24px;
  }

  .grid-item-box {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-width: 0;

    .img-box {
      position: relative;

      .tag-box {
        position: absolute;
        z-index: 2;
        top: 0;
        right: 0;
        font-size: 2em;
        line-height: 1;
        padding: 0.4em 0.6em 0.3em;
        transform: scale(0.4) translateX(0.5em) translatey(-0.6em);
        transform-origin: 100% 0;
        border-radius: 200rpx;
        white-space: nowrap;
      }
    }

    .title-box {
      width: 100%;
      min-width: 0;

      .grid-text {
        max-width: 100%;
        overflow: hidden;
        text-align: center;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .grid-tip {
        max-width: 100%;
        overflow: hidden;
        font-size: 24rpx;
        white-space: nowrap;
        text-align: center;
        text-overflow: ellipsis;
      }
    }
  }
</style>
