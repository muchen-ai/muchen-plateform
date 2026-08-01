const MAX_ROUTE_VALUE_LENGTH = 128;

const indicatorDetailTemplate = Object.freeze({
  header: Object.freeze({
    title: '地区生产总值',
    subtitle: '经济态势 · 市统计局',
    badge: '演示数据',
  }),
  summary: Object.freeze({
    status: '正常',
    period: '2026年上半年',
    value: '1,258.4',
    unit: '亿元',
    yearOnYear: '+6.8%',
    targetProgress: '52.4%',
    updatedAt: '2026-07-26 18:20',
    source: '市统计局',
  }),
  trend: Object.freeze({
    title: '趋势分析',
    ranges: Object.freeze([
      Object.freeze({ key: 'six', label: '近6个季度' }),
      Object.freeze({ key: 'four', label: '近4个季度' }),
    ]),
    points: Object.freeze([
      Object.freeze({ period: '25Q1', value: 5.4 }),
      Object.freeze({ period: '25Q2', value: 5.7 }),
      Object.freeze({ period: '25Q3', value: 5.9 }),
      Object.freeze({ period: '25Q4', value: 6.1 }),
      Object.freeze({ period: '26Q1', value: 6.3 }),
      Object.freeze({ period: '26Q2', value: 6.8 }),
    ]),
    initialRange: 'six',
    insight: '连续3个季度增速高于全省平均水平',
  }),
  comparison: Object.freeze({
    title: '全省对比',
    rows: Object.freeze([
      Object.freeze({
        key: 'city',
        label: '白银市',
        value: '6.8%',
        progress: 68,
        rank: '第4',
        tone: 'primary',
      }),
      Object.freeze({
        key: 'province',
        label: '全省平均',
        value: '6.2%',
        progress: 62,
        rank: '',
        tone: 'muted',
      }),
      Object.freeze({
        key: 'target',
        label: '年度目标',
        value: '6.0%',
        progress: 60,
        rank: '',
        tone: 'muted',
      }),
    ]),
  }),
  interpretation: Object.freeze({
    title: 'AI专业解读',
    confidence: '可信度96%',
    description:
      '第二产业增加值和制造业投资是上半年增长的主要动力，分别贡献2.6和1.7个百分点。消费恢复仍需巩固，建议持续跟踪限额以上零售额。',
    bullets: Object.freeze([
      '工业投资增速10.2%，形成主要支撑',
      '重大项目完成投资同比增长8.7%',
      '第三产业增速较一季度提高0.4个百分点',
    ]),
    action: '追问这个指标',
  }),
  definitions: Object.freeze({
    title: '指标口径',
    rows: Object.freeze([
      Object.freeze({ label: '统计范围', value: '白银市行政区域内所有常住单位' }),
      Object.freeze({ label: '更新频率', value: '季度' }),
      Object.freeze({ label: '责任部门', value: '市统计局' }),
      Object.freeze({ label: '口径说明', value: '按不变价格计算增速，最终值以统计公报为准' }),
    ]),
  }),
});

const cloneFrozenObject = (value) => Object.freeze({ ...value });

const cloneFrozenRecords = (records) =>
  Object.freeze(records.map((record) => cloneFrozenObject(record)));

const readOwnDecodedString = (options, key, fallback = '') => {
  if (
    !options ||
    typeof options !== 'object' ||
    !Object.prototype.hasOwnProperty.call(options, key)
  ) {
    return fallback;
  }

  const value = options[key];
  if (typeof value !== 'string' || value.length > MAX_ROUTE_VALUE_LENGTH) {
    return fallback;
  }

  try {
    const decodedValue = decodeURIComponent(value).trim();
    if (
      decodedValue.length === 0 ||
      decodedValue.length > MAX_ROUTE_VALUE_LENGTH ||
      /[\u0000-\u001f\u007f]/.test(decodedValue)
    ) {
      return fallback;
    }
    return decodedValue;
  } catch {
    return fallback;
  }
};

const normalizeRange = (value) =>
  indicatorDetailTemplate.trend.ranges.some((range) => range.key === value) ? value : 'six';

export const createIndicatorDetailFixture = (options = {}) => {
  const scene = readOwnDecodedString(options, 'prototypeScene', 'regional-gdp');
  const code = readOwnDecodedString(options, 'code', 'GDP');
  const range = readOwnDecodedString(options, 'range', 'six');
  const isRegionalGdp = scene === 'regional-gdp' && code === 'GDP';

  return Object.freeze({
    code: 'GDP',
    header: cloneFrozenObject(indicatorDetailTemplate.header),
    summary: cloneFrozenObject(indicatorDetailTemplate.summary),
    trend: Object.freeze({
      title: indicatorDetailTemplate.trend.title,
      ranges: cloneFrozenRecords(indicatorDetailTemplate.trend.ranges),
      points: cloneFrozenRecords(indicatorDetailTemplate.trend.points),
      initialRange: isRegionalGdp ? normalizeRange(range) : 'six',
      insight: indicatorDetailTemplate.trend.insight,
    }),
    comparison: Object.freeze({
      title: indicatorDetailTemplate.comparison.title,
      rows: cloneFrozenRecords(indicatorDetailTemplate.comparison.rows),
    }),
    interpretation: Object.freeze({
      ...indicatorDetailTemplate.interpretation,
      bullets: Object.freeze([...indicatorDetailTemplate.interpretation.bullets]),
    }),
    definitions: Object.freeze({
      title: indicatorDetailTemplate.definitions.title,
      rows: cloneFrozenRecords(indicatorDetailTemplate.definitions.rows),
    }),
  });
};
