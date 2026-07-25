<template>
  <canvas
    :id="canvasId"
    :canvas-id="canvasId"
    class="indicator-sparkline-canvas"
    :style="canvasStyle"
  />
</template>

<script setup>
  import { computed, getCurrentInstance, nextTick, onMounted, watch } from 'vue';

  const props = defineProps({
    code: {
      type: String,
      required: true,
    },
    points: {
      type: Array,
      default: () => [],
    },
    muted: {
      type: Boolean,
      default: false,
    },
  });

  const instance = getCurrentInstance();
  const width = 72;
  const height = 26;
  const canvasId = computed(
    () => `indicatorSparkline-${String(props.code).replace(/[^a-zA-Z0-9_-]/g, '-')}`,
  );
  const canvasStyle = `width:${width}px;height:${height}px;`;
  const setStrokeStyle = (context, value) =>
    context.setStrokeStyle ? context.setStrokeStyle(value) : (context.strokeStyle = value);
  const setLineWidth = (context, value) =>
    context.setLineWidth ? context.setLineWidth(value) : (context.lineWidth = value);
  const setFillStyle = (context, value) =>
    context.setFillStyle ? context.setFillStyle(value) : (context.fillStyle = value);

  const createH5Context = () => {
    // #ifdef H5
    const canvas = instance?.proxy?.$el?.querySelector?.('canvas');
    if (!canvas?.getContext) return null;
    const pixelRatio = Math.max(Number(uni.getSystemInfoSync().pixelRatio || 1), 1);
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    const context = canvas.getContext('2d');
    context.scale(pixelRatio, pixelRatio);
    return context;
    // #endif

    return null;
  };

  const draw = () => {
    nextTick(() => {
      const values = props.points.map(Number).filter(Number.isFinite);
      const context = createH5Context() || uni.createCanvasContext(canvasId.value, instance?.proxy);
      context.clearRect(0, 0, width, height);
      if (values.length < 2) return;

      const minimum = Math.min(...values);
      const maximum = Math.max(...values);
      const range = Math.max(maximum - minimum, 1);
      const coordinates = values.map((value, index) => ({
        x: 4 + ((width - 8) / Math.max(values.length - 1, 1)) * index,
        y: 4 + (height - 8) * (1 - (value - minimum) / range),
      }));

      context.beginPath();
      setStrokeStyle(context, props.muted ? '#9eb0c2' : '#1769e8');
      setLineWidth(context, 1.5);
      coordinates.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.stroke();

      coordinates.forEach((point) => {
        context.beginPath();
        setFillStyle(context, props.muted ? '#9eb0c2' : '#1769e8');
        context.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
        context.fill();
      });
      context.draw?.();
    });
  };

  watch(() => props.points, draw, { deep: true });
  onMounted(draw);
</script>

<style lang="scss" scoped>
  .indicator-sparkline-canvas {
    display: block;
    width: 144rpx;
    height: 52rpx;
  }
</style>
