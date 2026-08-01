<template>
  <s-layout navbar="none" :bgStyle="{ backgroundColor: '#f8f9fc' }">
    <view v-if="isApprovedCanvas" class="sector-detail-prototype-canvas">
      <image
        class="sector-detail-prototype-canvas__image"
        src="/static/region/sector-detail-prototype-06.png"
        mode="scaleToFill"
        aria-hidden="true"
      />
      <view
        class="sector-detail-prototype-hit sector-detail-prototype-hit--back"
        aria-label="返回"
        role="button"
        tabindex="0"
        @tap="goBack"
        @keydown.enter.prevent="goBack"
        @keydown.space.prevent="goBack"
      ><text class="sector-detail-prototype-copy">返回</text></view>
      <view
        class="sector-detail-prototype-hit sector-detail-prototype-hit--all"
        aria-label="全部指标"
        role="button"
        tabindex="0"
        @tap="showAllIndicators"
        @keydown.enter.prevent="showAllIndicators"
        @keydown.space.prevent="showAllIndicators"
      ><text class="sector-detail-prototype-copy">全部指标</text></view>
      <view class="sector-detail-prototype-screenreader" role="region" aria-label="经济运行板块详情">
        <text>经济运行，46条责任项，8个责任部门。关键指标趋势与重点指标。</text>
      </view>
      <view
        v-for="(item, index) in fixture.indicators"
        :key="item.code"
        class="sector-detail-prototype-hit sector-detail-prototype-hit--indicator"
        :style="{ top: `${59.8 + index * 6.105}%` }"
        :aria-label="`查看${item.name}`"
        role="button"
        tabindex="0"
        @tap="showIndicator(item)"
        @keydown.enter.prevent="showIndicator(item)"
        @keydown.space.prevent="showIndicator(item)"
      ><text class="sector-detail-prototype-copy">{{ item.name }}</text></view>
    </view>

    <view v-else-if="prototypeScene === 'economic-situation'" class="sector-detail-page">
      <view class="sector-detail-header">
        <view class="sector-detail-header__back" aria-label="返回" role="button" @tap="goBack">
          <uni-icons type="back" size="36" color="#10233f" />
        </view>
        <view class="sector-detail-header__copy">
          <text class="sector-detail-header__title">{{ fixture.title }}</text>
          <text class="sector-detail-header__subtitle">{{ fixture.subtitle }}</text>
        </view>
        <view class="sector-detail-header__tag">{{ fixture.tag }}</view>
      </view>

      <view class="sector-detail-content">
        <view class="sector-insight" aria-label="AI板块洞察">
          <view class="sector-insight__eyebrow">
            <uni-icons type="star-filled" size="27" color="#66dbed" />
            <text>{{ fixture.insight.eyebrow }}</text>
          </view>
          <text class="sector-insight__title">{{ fixture.insight.title }}</text>
          <text class="sector-insight__description">{{ fixture.insight.description }}</text>
          <text class="sector-insight__updated">更新于 {{ fixture.insight.updatedAt }}</text>
        </view>

        <view class="sector-summary">
          <view
            v-for="(item, index) in fixture.summary"
            :key="item.label"
            class="sector-summary__item"
            :class="{ 'sector-summary__item--divided': index > 0 }"
          >
            <text class="sector-summary__label">{{ item.label }}</text>
            <text :class="['sector-summary__value', `is-${item.tone}`]">{{ item.value }}</text>
            <text class="sector-summary__note">{{ item.note }}</text>
          </view>
        </view>

        <view class="sector-trend">
          <view class="sector-section-heading sector-trend__heading">
            <view class="sector-section-heading__title">
              <view class="sector-section-heading__accent"></view>
              <text>关键指标趋势</text>
            </view>
            <text class="sector-section-heading__meta">近6个月</text>
          </view>
          <canvas
            id="sectorTrendCanvas"
            canvas-id="sectorTrendCanvas"
            class="sector-trend__canvas"
          />
          <view class="sector-trend__legend">
            <view class="sector-trend__legend-item">
              <view class="sector-trend__legend-line is-actual"></view>
              <text>实际增速</text>
            </view>
            <view class="sector-trend__legend-item">
              <view class="sector-trend__legend-line is-target"></view>
              <text>目标增速</text>
            </view>
          </view>
        </view>

        <view class="sector-section-heading sector-indicators__heading">
          <view class="sector-section-heading__title">
            <view class="sector-section-heading__accent"></view>
            <text>重点指标</text>
          </view>
          <view
            class="sector-all-indicators"
            aria-label="全部指标"
            role="button"
            @tap="showAllIndicators"
          >
            <text>全部指标</text>
            <uni-icons type="right" size="23" color="#747e8c" />
          </view>
        </view>

        <view class="sector-indicators">
          <view
            v-for="item in fixture.indicators"
            :key="item.code"
            class="sector-indicator-row"
            role="button"
            :aria-label="`查看${item.name}`"
            @tap="showIndicator(item)"
          >
            <view class="sector-indicator-row__copy">
              <text class="sector-indicator-row__name">{{ item.name }}</text>
              <text class="sector-indicator-row__meta">{{ item.meta }}</text>
            </view>
            <view class="sector-indicator-row__metric">
              <text class="sector-indicator-row__value">{{ item.value }}</text>
              <text :class="['sector-indicator-row__change', `is-${item.changeTone}`]">
                {{ item.change }}
              </text>
            </view>
            <view :class="['sector-indicator-row__status', `is-${item.statusTone}`]">
              {{ item.status }}
            </view>
            <uni-icons type="right" size="25" color="#10233f" />
          </view>
        </view>

        <view class="sector-data-note" aria-label="数据说明">
          <uni-icons type="info" size="31" color="#1767d9" />
          <view class="sector-data-note__copy">
            <text class="sector-data-note__title">{{ fixture.note.title }}</text>
            <text class="sector-data-note__description">{{ fixture.note.description }}</text>
          </view>
        </view>
      </view>
    </view>
  </s-layout>
</template>

<script setup>
  import { computed, getCurrentInstance, nextTick, onMounted, ref } from 'vue';
  import { onLoad, onResize, onUnload } from '@dcloudio/uni-app';
  import sheep from '@/sheep';
  import { createSectorDetailFixture } from '@/region/mock/sector-detail';

  const fixture = createSectorDetailFixture();
  const prototypeScene = ref('economic-situation');
  const prototypeVisual = ref(false);
  const isApprovedCanvas = computed(
    () => prototypeVisual.value && prototypeScene.value === 'economic-situation',
  );
  const instance = getCurrentInstance();
  const chartSize = Object.freeze({ width: 700, height: 340 });
  let trendRedrawTimer = null;
  let isTrendDisposed = false;

  const toPixels = (rpx) => {
    const width = Number(uni.getSystemInfoSync().windowWidth || 750);
    return (width / 750) * rpx;
  };

  const createH5CanvasContext = (width, height) => {
    // #ifdef H5
    const canvas = instance?.proxy?.$el?.querySelector?.('#sectorTrendCanvas canvas');
    const target = canvas || instance?.proxy?.$el?.querySelector?.('#sectorTrendCanvas');
    if (!target?.getContext) return null;
    const pixelRatio = Math.max(Number(uni.getSystemInfoSync().pixelRatio || 1), 1);
    target.width = Math.round(width * pixelRatio);
    target.height = Math.round(height * pixelRatio);
    const context = target.getContext('2d');
    context.scale(pixelRatio, pixelRatio);
    return context;
    // #endif

    return null;
  };

  const setCanvasStroke = (context, color, width, dash = []) => {
    if (typeof context.setStrokeStyle === 'function') {
      context.setStrokeStyle(color);
    } else {
      context.strokeStyle = color;
    }
    if (typeof context.setLineWidth === 'function') {
      context.setLineWidth(width);
    } else {
      context.lineWidth = width;
    }
    context.setLineDash?.(dash);
    if (typeof context.setLineCap === 'function') {
      context.setLineCap('round');
    } else {
      context.lineCap = 'round';
    }
    if (typeof context.setLineJoin === 'function') {
      context.setLineJoin('round');
    } else {
      context.lineJoin = 'round';
    }
  };

  const setCanvasFill = (context, color) => {
    if (typeof context.setFillStyle === 'function') {
      context.setFillStyle(color);
    } else {
      context.fillStyle = color;
    }
  };

  const setCanvasFont = (context, size) => {
    if (typeof context.setFontSize === 'function') {
      context.setFontSize(size);
    } else {
      context.font = `${size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    }
  };

  const setCanvasTextLayout = (context, align, baseline) => {
    if (typeof context.setTextAlign === 'function') {
      context.setTextAlign(align);
    } else {
      context.textAlign = align;
    }
    if (typeof context.setTextBaseline === 'function') {
      context.setTextBaseline(baseline);
    } else {
      context.textBaseline = baseline;
    }
  };

  const drawGrid = (context, frame) => {
    const labels = [8, 6, 4, 2, 0];
    setCanvasFont(context, toPixels(18.4));
    setCanvasFill(context, '#7d8796');
    setCanvasTextLayout(context, 'right', 'middle');

    labels.forEach((label, index) => {
      const y = frame.top + (frame.height / (labels.length - 1)) * index;
      setCanvasStroke(context, '#d7ddea', toPixels(1.4), [toPixels(6), toPixels(10)]);
      context.beginPath();
      context.moveTo(frame.left, y);
      context.lineTo(frame.left + frame.width, y);
      context.stroke();
      context.fillText(String(label), frame.left - toPixels(16), y);
    });
  };

  const drawMonthLabels = (context, frame) => {
    setCanvasFont(context, toPixels(18.4));
    setCanvasFill(context, '#747f8f');
    setCanvasTextLayout(context, 'center', 'top');

    fixture.trend.months.forEach((month, index) => {
      const step = frame.width / (fixture.trend.months.length - 1);
      context.fillText(month, frame.left + step * index, frame.top + frame.height + toPixels(14));
    });
  };

  const trendCoordinates = (values, frame) => {
    const step = frame.width / (values.length - 1);
    return values.map((value, index) =>
      Object.freeze({
        x: frame.left + step * index,
        y: frame.top + frame.height - (Number(value) / 8) * frame.height,
      }),
    );
  };

  const drawTarget = (context, frame) => {
    const points = trendCoordinates(fixture.trend.target, frame);
    setCanvasStroke(context, '#9aadd0', toPixels(2.5), [toPixels(10), toPixels(8)]);
    context.beginPath();
    points.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.stroke();
  };

  const drawActual = (context, frame) => {
    const points = trendCoordinates(fixture.trend.actual, frame);
    setCanvasStroke(context, '#285cf4', toPixels(5.5), []);
    context.beginPath();
    points.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.stroke();

    points.forEach((point) => {
      setCanvasFill(context, '#ffffff');
      context.beginPath();
      context.arc(point.x, point.y, toPixels(6), 0, 2 * Math.PI);
      context.fill();
      setCanvasStroke(context, '#285cf4', toPixels(3), []);
      context.stroke();
    });
  };

  const drawTrend = () => {
    nextTick(() => {
      if (isTrendDisposed) return;
      const width = toPixels(chartSize.width);
      const height = toPixels(chartSize.height);
      const context =
        createH5CanvasContext(width, height) ||
        uni.createCanvasContext('sectorTrendCanvas', instance?.proxy);
      if (!context) return;
      const frame = Object.freeze({
        left: toPixels(94),
        top: toPixels(36),
        width: width - toPixels(135),
        height: toPixels(274),
      });
      context.clearRect?.(0, 0, width, height);
      drawGrid(context, frame);
      drawTarget(context, frame);
      drawActual(context, frame);
      drawMonthLabels(context, frame);
      context.draw?.();
    });
  };

  const clearTrendRedraw = () => {
    if (trendRedrawTimer === null) return;
    clearTimeout(trendRedrawTimer);
    trendRedrawTimer = null;
  };

  const scheduleTrendRedraw = () => {
    if (isTrendDisposed || isApprovedCanvas.value) return;
    clearTrendRedraw();
    trendRedrawTimer = setTimeout(() => {
      trendRedrawTimer = null;
      drawTrend();
    }, 80);
  };

  const disposeTrendDrawing = () => {
    isTrendDisposed = true;
    clearTrendRedraw();
  };

  const showAllIndicators = () => {
    uni.showToast({ title: '已展示全部指标', icon: 'none' });
  };

  const showIndicator = (item) => {
    uni.showToast({ title: `${item.name}为演示指标`, icon: 'none' });
  };

  const goBack = () => sheep.$router.back();

  onLoad((options) => {
    prototypeScene.value = options?.prototypeScene || 'economic-situation';
    prototypeVisual.value = options?.prototypeVisual === '1';
  });
  onMounted(() => {
    if (!isApprovedCanvas.value) drawTrend();
  });
  onResize(scheduleTrendRedraw);
  onUnload(disposeTrendDrawing);
</script>

<style lang="scss" scoped>
  .sector-detail-prototype-canvas {
    position: relative;
    width: 100%;
    min-height: 100vh;
    aspect-ratio: 853 / 2280;
    background: #f8f9fc;
  }

  .sector-detail-prototype-canvas__image {
    display: block;
    width: 100%;
    height: 267.2919vw;
  }

  .sector-detail-prototype-hit {
    position: absolute;
    z-index: 1;
    display: block;
    box-sizing: border-box;
    outline: 0;
  }

  .sector-detail-prototype-hit:focus-visible {
    outline: 3rpx solid #2568e9;
    outline-offset: -3rpx;
  }

  .sector-detail-prototype-copy,
  .sector-detail-prototype-screenreader {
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

  .sector-detail-prototype-hit--back {
    top: 1.05%;
    left: 2.2%;
    width: 15%;
    height: 5.2%;
  }

  .sector-detail-prototype-hit--all {
    /* Matches the "全部指标" control below the trend card, not the trend card itself. */
    top: 56.4%;
    right: 3.2%;
    width: 22%;
    height: 2.6%;
  }

  .sector-detail-prototype-hit--indicator {
    left: 3.1%;
    width: 93.8%;
    height: 6.105%;
  }
</style>
<style lang="scss" scoped src="./sector-detail.scss"></style>
