<template>
  <view class="overview-trend">
    <view v-if="series.length" class="overview-trend__legend">
      <view v-for="(item, index) in series" :key="item.code" class="overview-trend__legend-item">
        <view
          class="overview-trend__legend-line"
          :class="{ 'is-dashed': index < series.length - 1 }"
          :style="{ borderColor: palette[index] }"
        ></view>
        <text>{{ shortName(item.name) }}</text>
      </view>
    </view>

    <view class="overview-trend__canvas-wrap">
      <canvas
        v-show="series.length"
        id="overviewTrendCanvas"
        canvas-id="overviewTrendCanvas"
        class="overview-trend__canvas"
        :style="canvasStyle"
      />
      <view v-if="!series.length" class="overview-trend__empty">
        <uni-icons type="bars" size="24" color="#a5b2c1" />
        <text>当前期暂无趋势数据</text>
      </view>
    </view>
  </view>
</template>

<script setup>
  import { computed, getCurrentInstance, nextTick, onMounted, ref, watch } from 'vue';

  const props = defineProps({
    series: {
      type: Array,
      default: () => [],
    },
  });

  const palette = Object.freeze(['#9eabba', '#70aaf6', '#1769e8']);
  const instance = getCurrentInstance();
  const canvasWidth = ref(320);
  const canvasHeight = ref(164);
  const canvasStyle = computed(
    () => `width:${canvasWidth.value}px;height:${canvasHeight.value}px;`,
  );

  const shortName = (name = '') => (name.length > 8 ? `${name.slice(0, 8)}…` : name);
  const periodLabel = (period = '') => {
    const month = String(period).split('-')[1];
    return month ? `${Number(month)}月` : period;
  };

  const collectPeriods = () =>
    [...new Set(props.series.flatMap((series) => series.points.map((point) => point.periodValue)))]
      .sort()
      .slice(-6);

  const indexedValue = (points, period) => {
    const point = points.find((item) => item.periodValue === period);
    if (!point) return null;
    const firstValue = points[0]?.value;
    if (!Number.isFinite(firstValue) || firstValue === 0) return Number(point.value);
    return (Number(point.value) / firstValue) * 100;
  };

  const pointForPeriod = (points, period) =>
    points.find((item) => item.periodValue === period) || null;

  const createH5CanvasContext = () => {
    // #ifdef H5
    const canvas = instance?.proxy?.$el?.querySelector?.('canvas');
    if (!canvas?.getContext) return null;
    const pixelRatio = Math.max(Number(uni.getSystemInfoSync().pixelRatio || 1), 1);
    canvas.width = Math.round(canvasWidth.value * pixelRatio);
    canvas.height = Math.round(canvasHeight.value * pixelRatio);
    const nativeContext = canvas.getContext('2d');
    nativeContext.scale(pixelRatio, pixelRatio);

    return {
      setStrokeStyle: (value) => {
        nativeContext.strokeStyle = value;
      },
      setLineWidth: (value) => {
        nativeContext.lineWidth = value;
      },
      setFillStyle: (value) => {
        nativeContext.fillStyle = value;
      },
      setFontSize: (value) => {
        nativeContext.font = `${value}px system-ui, sans-serif`;
      },
      setTextAlign: (value) => {
        nativeContext.textAlign = value;
      },
      setLineDash: (segments) => nativeContext.setLineDash(segments),
      beginPath: () => nativeContext.beginPath(),
      moveTo: (x, y) => nativeContext.moveTo(x, y),
      lineTo: (x, y) => nativeContext.lineTo(x, y),
      stroke: () => nativeContext.stroke(),
      fillText: (text, x, y) => nativeContext.fillText(text, x, y),
      arc: (x, y, radius, startAngle, endAngle) =>
        nativeContext.arc(x, y, radius, startAngle, endAngle),
      fill: () => nativeContext.fill(),
      clearRect: (x, y, width, height) => nativeContext.clearRect(x, y, width, height),
      draw: () => {},
    };
    // #endif

    return null;
  };

  const drawGrid = (context, frame, periods) => {
    context.setStrokeStyle('#e1e8f0');
    context.setLineWidth(1);
    context.setFillStyle('#718095');
    context.setFontSize(10);

    for (let index = 0; index < 4; index += 1) {
      const y = frame.top + (frame.height / 3) * index;
      context.beginPath();
      context.moveTo(frame.left, y);
      context.lineTo(frame.left + frame.width, y);
      context.stroke();
    }

    periods.forEach((period, index) => {
      const denominator = Math.max(periods.length - 1, 1);
      const x = frame.left + (frame.width / denominator) * index;
      context.setTextAlign('center');
      context.fillText(periodLabel(period), x, frame.top + frame.height + 20);
    });
  };

  const drawSeries = (context, frame, periods) => {
    const values = props.series.flatMap((series) =>
      periods.map((period) => indexedValue(series.points, period)).filter(Number.isFinite),
    );
    const minimum = values.length ? Math.min(...values) : 0;
    const maximum = values.length ? Math.max(...values) : 100;
    const range = Math.max(maximum - minimum, 1);

    props.series.forEach((series, seriesIndex) => {
      const coordinates = periods
        .map((period, periodIndex) => {
          const value = indexedValue(series.points, period);
          if (!Number.isFinite(value)) return null;
          const sourcePoint = pointForPeriod(series.points, period);
          const denominator = Math.max(periods.length - 1, 1);
          return {
            x: frame.left + (frame.width / denominator) * periodIndex,
            y: frame.top + frame.height - ((value - minimum) / range) * frame.height,
            annotation: sourcePoint?.annotation,
            annotationName: sourcePoint?.annotationName,
          };
        })
        .filter(Boolean);

      if (!coordinates.length) return;
      context.setStrokeStyle(palette[seriesIndex]);
      context.setLineWidth(seriesIndex === props.series.length - 1 ? 2.5 : 1.6);
      if (typeof context.setLineDash === 'function') {
        context.setLineDash(seriesIndex === props.series.length - 1 ? [] : [5, 4], 0);
      }
      context.beginPath();
      coordinates.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.stroke();
      if (typeof context.setLineDash === 'function') context.setLineDash([], 0);

      coordinates.forEach((point) => {
        context.beginPath();
        context.setFillStyle(palette[seriesIndex]);
        context.arc(
          point.x,
          point.y,
          seriesIndex === props.series.length - 1 ? 3.4 : 2.5,
          0,
          2 * Math.PI,
        );
        context.fill();
      });

      if (seriesIndex === props.series.length - 1) {
        coordinates
          .filter((point) => point.annotation)
          .forEach((point) => {
            const labelY = Math.max(frame.top + 8, point.y - 34);
            context.setTextAlign('center');
            context.setFillStyle('#536982');
            context.setFontSize(9);
            context.fillText(point.annotationName, point.x, labelY);
            context.setFillStyle('#1769e8');
            context.setFontSize(12);
            context.fillText(point.annotation, point.x, labelY + 14);
            context.setStrokeStyle('#1769e8');
            context.setLineWidth(1);
            context.beginPath();
            context.moveTo(point.x, labelY + 18);
            context.lineTo(point.x, point.y - 5);
            context.stroke();
          });
      }
    });
  };

  const draw = () => {
    if (!props.series.length) return;
    const systemInfo = uni.getSystemInfoSync();
    canvasWidth.value = Math.max(280, Math.min(Number(systemInfo.windowWidth || 390) - 46, 430));
    canvasHeight.value = Math.round(canvasWidth.value * 0.34);

    nextTick(() => {
      const context =
        createH5CanvasContext() ||
        uni.createCanvasContext('overviewTrendCanvas', instance?.proxy);
      const periods = collectPeriods();
      const frame = {
        left: 18,
        top: 14,
        width: canvasWidth.value - 74,
        height: canvasHeight.value - 48,
      };
      context.clearRect(0, 0, canvasWidth.value, canvasHeight.value);
      drawGrid(context, frame, periods);
      drawSeries(context, frame, periods);
      context.draw?.();
    });
  };

  watch(
    () => props.series,
    () => draw(),
    { deep: true },
  );
  onMounted(draw);
</script>

<style lang="scss" scoped>
  .overview-trend {
    min-height: 220rpx;
  }

  .overview-trend__legend {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 18rpx;
    min-height: 42rpx;
    padding: 0 20rpx;
    color: #62748a;
    font-size: 19rpx;
  }

  .overview-trend__legend-item {
    display: flex;
    align-items: center;
    gap: 7rpx;
    min-width: 0;
  }

  .overview-trend__legend-line {
    width: 22rpx;
    flex: none;
    border-top: 4rpx solid;
    border-radius: 2rpx;
  }

  .overview-trend__legend-line.is-dashed {
    border-top-style: dashed;
  }

  .overview-trend__canvas-wrap {
    position: relative;
    display: flex;
    min-height: 170rpx;
    align-items: center;
    justify-content: center;
  }

  .overview-trend__canvas {
    display: block;
  }

  .overview-trend__empty {
    display: flex;
    min-height: 170rpx;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
    color: #8b98a8;
    font-size: 22rpx;
  }
</style>
