const setStroke = (context, color, width) => {
  if (typeof context.setStrokeStyle === 'function') context.setStrokeStyle(color);
  else context.strokeStyle = color;
  if (typeof context.setLineWidth === 'function') context.setLineWidth(width);
  else context.lineWidth = width;
  if (typeof context.setLineCap === 'function') context.setLineCap('round');
  else context.lineCap = 'round';
  if (typeof context.setLineJoin === 'function') context.setLineJoin('round');
  else context.lineJoin = 'round';
};

const line = (context, points, close = false) => {
  context.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  if (close) context.closePath();
  context.stroke();
};

const drawTrend = (context) => {
  line(context, [[8, 9], [8, 39], [42, 39]]);
  line(context, [[12, 32], [21, 23], [28, 29], [40, 13]]);
  line(context, [[33, 13], [40, 13], [40, 20]]);
};

const drawBuilding = (context) => {
  line(context, [[8, 40], [42, 40]]);
  line(context, [[12, 40], [12, 17], [27, 9], [27, 40]]);
  line(context, [[27, 24], [38, 24], [38, 40]]);
  [[18, 20], [18, 28], [18, 35]].forEach(([x, y]) => line(context, [[x, y], [x, y + 1]]));
};

const drawDepartmentBuilding = (context) => {
  line(context, [[8, 40], [43, 40]]);
  line(context, [[12, 40], [12, 17], [26, 9], [27, 40]]);
  line(context, [[27, 19], [39, 19], [39, 40]]);
  [20, 29.5].forEach((y) => {
    line(context, [[17, y], [17, y + 1]]);
    line(context, [[22, y], [22, y + 1]]);
  });
};

const drawBars = (context) => {
  line(context, [[7, 40], [42, 40]]);
  line(context, [[11, 40], [11, 28], [18, 28], [18, 40]]);
  line(context, [[22, 40], [22, 19], [29, 19], [29, 40]]);
  line(context, [[33, 40], [33, 10], [40, 10], [40, 40]]);
};

const drawLeaf = (context) => {
  context.beginPath();
  context.moveTo(24, 38);
  context.bezierCurveTo(11, 36, 7, 27, 8, 17);
  context.bezierCurveTo(18, 17, 25, 23, 24, 34);
  context.stroke();
  context.beginPath();
  context.moveTo(24, 35);
  context.bezierCurveTo(26, 21, 33, 14, 42, 14);
  context.bezierCurveTo(43, 26, 36, 34, 24, 35);
  context.stroke();
  line(context, [[24, 34], [24, 41]]);
};

const drawLayers = (context) => {
  line(context, [[7, 17], [24, 8], [41, 17], [24, 26], [7, 17]], true);
  line(context, [[8, 25], [24, 34], [40, 25]]);
  line(context, [[8, 33], [24, 42], [40, 33]]);
};

const drawPeople = (context) => {
  context.beginPath();
  context.arc(18, 19, 8, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.arc(32, 19, 8, -Math.PI * 0.68, Math.PI * 0.68);
  context.stroke();
  context.beginPath();
  context.arc(18, 39, 13, Math.PI * 1.05, Math.PI * 1.95);
  context.stroke();
  context.beginPath();
  context.arc(33, 39, 12, Math.PI * 1.08, Math.PI * 1.92);
  context.stroke();
};

const drawSpark = (context) => {
  line(context, [[24, 8], [28, 20], [39, 24], [28, 28], [24, 41], [19, 28], [8, 24], [19, 20], [24, 8]], true);
  line(context, [[36, 8], [36, 15]]);
  line(context, [[32.5, 11.5], [39.5, 11.5]]);
  line(context, [[40, 29], [40, 34]]);
  line(context, [[37.5, 31.5], [42.5, 31.5]]);
};

const drawShield = (context) => {
  line(context, [[9, 12], [39, 12], [38, 29], [34, 36], [24, 42], [14, 36], [10, 29], [9, 12]], true);
  line(context, [[24, 20], [24, 29]]);
  line(context, [[24, 34], [24, 35]]);
};

const drawDatabase = (context) => {
  context.beginPath();
  context.ellipse(24, 13, 15, 7, 0, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.moveTo(9, 13);
  context.lineTo(9, 34);
  context.bezierCurveTo(9, 43, 39, 43, 39, 34);
  context.lineTo(39, 13);
  context.stroke();
  context.beginPath();
  context.moveTo(9, 23);
  context.bezierCurveTo(9, 32, 39, 32, 39, 23);
  context.stroke();
  context.beginPath();
  context.moveTo(9, 33);
  context.bezierCurveTo(9, 42, 39, 42, 39, 33);
  context.stroke();
};

const iconDrawers = Object.freeze({
  trend: drawTrend,
  bars: drawBars,
  building: drawBuilding,
  leaf: drawLeaf,
  layers: drawLayers,
  people: drawPeople,
  spark: drawSpark,
  shield: drawShield,
  database: drawDatabase,
});

const createIconContext = ({ instance, item, scene }) => {
  const canvasPrefix = scene === 'search-results'
    ? 'dataSearchIcon'
    : scene === 'department'
      ? 'dataDepartmentIcon'
      : 'dataSectorIcon';
  // #ifdef H5
  const root = instance?.proxy?.$el;
  const host = root?.querySelector?.(`#${canvasPrefix}-${item.id}`);
  const target = host?.querySelector?.('canvas') || host;
  if (target?.getContext) {
    const size = Number(host?.getBoundingClientRect?.().width || 54);
    const pixelRatio = Math.max(Number(uni.getSystemInfoSync().pixelRatio || 1), 1);
    target.width = Math.round(size * pixelRatio);
    target.height = Math.round(size * pixelRatio);
    const context = target.getContext('2d');
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    return { context, size, isH5: true };
  }
  // #endif

  const baseSize = scene === 'department' ? 48 : 54;
  const size = (Number(uni.getSystemInfoSync().windowWidth || 750) / 750) * baseSize;
  return {
    context: uni.createCanvasContext(`${canvasPrefix}-${item.id}`, instance?.proxy),
    size,
    isH5: false,
  };
};

const drawItemIcon = ({ instance, item, scene }) => {
  const { context, size, isH5 } = createIconContext({ instance, item, scene });
  if (!context) return;
  context.clearRect?.(0, 0, size, size);
  context.save?.();
  context.scale(size / 48, size / 48);
  setStroke(context, item.color, scene === 'department' ? 2.9 : 2.8);
  const drawer = scene === 'department' ? drawDepartmentBuilding : iconDrawers[item.icon];
  drawer?.(context);
  context.restore?.();
  if (!isH5) context.draw?.();
};

const drawFilterIcon = (instance) => {
  // #ifdef H5
  const root = instance?.proxy?.$el;
  const host = root?.querySelector?.('#dataSectorFilterIcon');
  const target = host?.querySelector?.('canvas') || host;
  if (target?.getContext) {
    const size = Number(host?.getBoundingClientRect?.().width || 40);
    const pixelRatio = Math.max(Number(uni.getSystemInfoSync().pixelRatio || 1), 1);
    target.width = Math.round(size * pixelRatio);
    target.height = Math.round(size * pixelRatio);
    const context = target.getContext('2d');
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.scale(size / 40, size / 40);
    setStroke(context, '#0b2142', 2.7);
    line(context, [[4, 5], [36, 5], [25, 18], [25, 31], [16, 36], [16, 18], [4, 5]], true);
    return;
  }
  // #endif

  const size = (Number(uni.getSystemInfoSync().windowWidth || 750) / 750) * 40;
  const context = uni.createCanvasContext('dataSectorFilterIcon', instance?.proxy);
  context.scale(size / 40, size / 40);
  setStroke(context, '#0b2142', 2.7);
  line(context, [[4, 5], [36, 5], [25, 18], [25, 31], [16, 36], [16, 18], [4, 5]], true);
  context.draw?.();
};

const createStandaloneContext = ({ instance, id, fallbackWidth, fallbackHeight }) => {
  // #ifdef H5
  const root = instance?.proxy?.$el;
  const host = root?.querySelector?.(`#${id}`);
  const target = host?.querySelector?.('canvas') || host;
  if (target?.getContext) {
    const rect = host?.getBoundingClientRect?.();
    const width = Number(rect?.width || fallbackWidth);
    const height = Number(rect?.height || fallbackHeight);
    const pixelRatio = Math.max(Number(uni.getSystemInfoSync().pixelRatio || 1), 1);
    target.width = Math.round(width * pixelRatio);
    target.height = Math.round(height * pixelRatio);
    const context = target.getContext('2d');
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    return { context, width, height, isH5: true };
  }
  // #endif

  const scale = Number(uni.getSystemInfoSync().windowWidth || 750) / 750;
  return {
    context: uni.createCanvasContext(id, instance?.proxy),
    width: fallbackWidth * scale,
    height: fallbackHeight * scale,
    isH5: false,
  };
};

const drawSearchEmptyIcon = (instance) => {
  const { context, width, height, isH5 } = createStandaloneContext({
    instance,
    id: 'dataSearchEmptyIcon',
    fallbackWidth: 76,
    fallbackHeight: 76,
  });
  if (!context) return;
  context.clearRect?.(0, 0, width, height);
  context.save?.();
  context.scale(width / 48, height / 48);
  setStroke(context, '#8ca2c5', 3.2);
  line(context, [[9, 4], [29, 4], [40, 15], [40, 44], [9, 44], [9, 4]], true);
  line(context, [[29, 4], [29, 15], [40, 15]]);
  context.beginPath();
  context.arc(22, 28, 6.5, 0, Math.PI * 2);
  context.stroke();
  line(context, [[27, 33], [33, 39]]);
  context.restore?.();
  if (!isH5) context.draw?.();
};

const drawSearchEmptyArrow = (instance) => {
  const { context, width, height, isH5 } = createStandaloneContext({
    instance,
    id: 'dataSearchEmptyArrow',
    fallbackWidth: 40,
    fallbackHeight: 32,
  });
  if (!context) return;
  context.clearRect?.(0, 0, width, height);
  context.save?.();
  context.scale(width / 40, height / 32);
  setStroke(context, '#2568e9', 2.6);
  line(context, [[3, 16], [34, 16]]);
  line(context, [[25, 7], [34, 16], [25, 25]]);
  context.restore?.();
  if (!isH5) context.draw?.();
};

export const drawIndicatorIcons = ({ instance, items, scene }) => {
  items.forEach((item) => drawItemIcon({ instance, item, scene }));
  if (scene === 'search-empty') {
    drawSearchEmptyIcon(instance);
    drawSearchEmptyArrow(instance);
  }
  drawFilterIcon(instance);
};
