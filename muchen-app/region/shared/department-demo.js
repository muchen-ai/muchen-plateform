const TOPIC_COVERS = Object.freeze({
  water: '/static/regional/topics/water.jpg',
  investment: '/static/regional/topics/investment.jpg',
  statistics: '/static/regional/topics/statistics.jpg',
  development: '/static/regional/topics/development.jpg',
});

const DEMO_TOPICS = Object.freeze([
  Object.freeze({
    id: 'demo-water',
    name: '水利局',
    subtitle: '水情监测 · 工程运行',
    cover: TOPIC_COVERS.water,
    completionRate: 98,
    submitted: 49,
    total: 50,
  }),
  Object.freeze({
    id: 'demo-investment',
    name: '招商局',
    subtitle: '项目招商 · 企业跟踪',
    cover: TOPIC_COVERS.investment,
    completionRate: 96,
    submitted: 24,
    total: 25,
  }),
  Object.freeze({
    id: 'demo-statistics',
    name: '统计局',
    subtitle: '数据发布 · 统计分析',
    cover: TOPIC_COVERS.statistics,
    completionRate: 100,
    submitted: 42,
    total: 42,
  }),
  Object.freeze({
    id: 'demo-development',
    name: '发改委',
    subtitle: '市场运行 · 消费分析',
    cover: TOPIC_COVERS.development,
    completionRate: 97,
    submitted: 32,
    total: 33,
  }),
  Object.freeze({
    id: 'demo-industry',
    name: '工信局',
    subtitle: '产业运行 · 企业服务',
    cover: TOPIC_COVERS.statistics,
    completionRate: 95,
    submitted: 38,
    total: 40,
  }),
  Object.freeze({
    id: 'demo-commerce',
    name: '商务局',
    subtitle: '市场运行 · 消费分析',
    cover: TOPIC_COVERS.investment,
    completionRate: 97,
    submitted: 29,
    total: 30,
  }),
]);

const DETAIL_PRESETS = Object.freeze({
  'demo-water': Object.freeze({
    subtitle: '水情监测 · 工程运行 · 防汛调度',
    keyIndicators: Object.freeze([
      Object.freeze({
        code: 'WATER_RESOURCES',
        name: '水资源量',
        value: 12.45,
        unit: '亿m³',
        changeLabel: '同比 -6.2%',
        direction: 'down',
      }),
      Object.freeze({
        code: 'WATER_INVESTMENT',
        name: '水利投资完成额',
        value: 28.63,
        unit: '亿元',
        changeLabel: '同比 +12.4%',
        direction: 'up',
      }),
      Object.freeze({
        code: 'FLOOD_CONTROL',
        name: '防汛隐患整改率',
        value: 98.5,
        unit: '%',
        changeLabel: '同比 +1pct',
        direction: 'up',
      }),
    ]),
    trendMetricName: '水利投资完成额（亿元）',
    trendValues: Object.freeze([
      Object.freeze([8, 12, 15, 17, 21, 24]),
      Object.freeze([10, 15, 19, 22, 25, 29]),
      Object.freeze([13, 20, 23, 26, 29, 34]),
    ]),
  }),
  'demo-investment': Object.freeze({
    subtitle: '项目招商 · 企业跟踪 · 落地服务',
    keyIndicators: Object.freeze([
      Object.freeze({
        code: 'SIGNED_INVESTMENT',
        name: '签约投资额',
        value: 186.2,
        unit: '亿元',
        changeLabel: '同比 +9.6%',
        direction: 'up',
      }),
      Object.freeze({
        code: 'NEW_PROJECTS',
        name: '新签约项目',
        value: 42,
        unit: '个',
        changeLabel: '同比 +5个',
        direction: 'up',
      }),
      Object.freeze({
        code: 'LANDING_RATE',
        name: '项目落地率',
        value: 91.8,
        unit: '%',
        changeLabel: '同比 +2.3pct',
        direction: 'up',
      }),
    ]),
    trendMetricName: '签约投资额（亿元）',
    trendValues: Object.freeze([
      Object.freeze([22, 45, 71, 98, 125, 151]),
      Object.freeze([26, 51, 79, 110, 141, 170]),
      Object.freeze([31, 60, 92, 126, 157, 186]),
    ]),
  }),
  'demo-statistics': Object.freeze({
    subtitle: '数据发布 · 统计监测 · 运行分析',
    keyIndicators: Object.freeze([
      Object.freeze({
        code: 'GDP',
        name: '地区生产总值',
        value: 1296.5,
        unit: '亿元',
        changeLabel: '同比 +6.8%',
        direction: 'up',
      }),
      Object.freeze({
        code: 'COLLECTION_RATE',
        name: '数据采集率',
        value: 100,
        unit: '%',
        changeLabel: '同比 +1.5pct',
        direction: 'up',
      }),
      Object.freeze({
        code: 'RELEASE_TIMELINESS',
        name: '发布及时率',
        value: 99.2,
        unit: '%',
        changeLabel: '同比 +0.8pct',
        direction: 'up',
      }),
    ]),
    trendMetricName: '地区生产总值（亿元）',
    trendValues: Object.freeze([
      Object.freeze([160, 340, 535, 745, 952, 1168]),
      Object.freeze([176, 370, 578, 808, 1032, 1215]),
      Object.freeze([189, 398, 624, 867, 1095, 1297]),
    ]),
  }),
  'demo-development': Object.freeze({
    subtitle: '项目调度 · 规划监测 · 运行研判',
    keyIndicators: Object.freeze([
      Object.freeze({
        code: 'FIXED_INVESTMENT',
        name: '固定资产投资增速',
        value: 8.5,
        unit: '%',
        changeLabel: '同比 +1.2pct',
        direction: 'up',
      }),
      Object.freeze({
        code: 'KEY_PROJECTS',
        name: '重点项目完成投资',
        value: 428.6,
        unit: '亿元',
        changeLabel: '同比 +11.3%',
        direction: 'up',
      }),
      Object.freeze({
        code: 'PROJECT_RATE',
        name: '项目开工率',
        value: 96.4,
        unit: '%',
        changeLabel: '同比 +2.1pct',
        direction: 'up',
      }),
    ]),
    trendMetricName: '重点项目完成投资（亿元）',
    trendValues: Object.freeze([
      Object.freeze([55, 112, 171, 235, 301, 366]),
      Object.freeze([62, 125, 192, 264, 338, 405]),
      Object.freeze([68, 139, 211, 288, 361, 429]),
    ]),
  }),
  'demo-industry': Object.freeze({
    subtitle: '产业运行 · 企业服务 · 数字赋能',
    keyIndicators: Object.freeze([
      Object.freeze({
        code: 'INDUSTRIAL_GROWTH',
        name: '规上工业增加值增速',
        value: 7.1,
        unit: '%',
        changeLabel: '同比 +0.9pct',
        direction: 'up',
      }),
      Object.freeze({
        code: 'ENTERPRISES',
        name: '规上工业企业',
        value: 486,
        unit: '家',
        changeLabel: '同比 +18家',
        direction: 'up',
      }),
      Object.freeze({
        code: 'DIGITAL_RATE',
        name: '企业数字化覆盖率',
        value: 93.6,
        unit: '%',
        changeLabel: '同比 +4.1pct',
        direction: 'up',
      }),
    ]),
    trendMetricName: '规上工业增加值增速（%）',
    trendValues: Object.freeze([
      Object.freeze([4.1, 4.5, 5.1, 5.4, 5.8, 6.1]),
      Object.freeze([4.6, 5.0, 5.6, 6.0, 6.3, 6.7]),
      Object.freeze([5.2, 5.8, 6.2, 6.5, 6.8, 7.1]),
    ]),
  }),
  'demo-commerce': Object.freeze({
    subtitle: '市场运行 · 消费分析 · 商贸流通',
    keyIndicators: Object.freeze([
      Object.freeze({
        code: 'RETAIL_SALES',
        name: '社会消费品零售总额',
        value: 623.8,
        unit: '亿元',
        changeLabel: '同比 +5.4%',
        direction: 'up',
      }),
      Object.freeze({
        code: 'ONLINE_RETAIL',
        name: '网络零售额',
        value: 96.4,
        unit: '亿元',
        changeLabel: '同比 +12.8%',
        direction: 'up',
      }),
      Object.freeze({
        code: 'MARKET_ENTITIES',
        name: '商贸主体',
        value: 3.26,
        unit: '万户',
        changeLabel: '同比 +3.6%',
        direction: 'up',
      }),
    ]),
    trendMetricName: '社会消费品零售总额（亿元）',
    trendValues: Object.freeze([
      Object.freeze([73, 154, 242, 338, 439, 548]),
      Object.freeze([79, 166, 261, 365, 474, 582]),
      Object.freeze([86, 180, 283, 394, 508, 624]),
    ]),
  }),
});

const PERIODS = Object.freeze(['01', '02', '03', '04', '05', '06']);
const QUALITY = Object.freeze({
  dataTimeliness: 98,
  dataCompleteness: 96,
  logicalPassRate: 97,
});

const clone = (value) => {
  if (Array.isArray(value)) return value.map(clone);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]));
  }
  return value;
};

const normalizePeriod = (periodValue) =>
  /^\d{4}-\d{2}$/.test(String(periodValue || '')) ? String(periodValue) : '2026-06';

const trendSeries = (values, periodValue) => {
  const year = Number(normalizePeriod(periodValue).slice(0, 4));
  return values.map((points, index) => ({
    code: `demo-${year - 2 + index}`,
    name: `${year - 2 + index}年`,
    points: points.map((value, pointIndex) => ({
      periodValue: `${year - 2 + index}-${PERIODS[pointIndex]}`,
      value,
    })),
  }));
};

const topicFor = (departmentKey = '') => {
  const key = String(departmentKey || '');
  return (
    DEMO_TOPICS.find(
      (topic) =>
        topic.id === key || topic.name === key || key.includes(topic.id.replace('demo-', '')),
    ) || DEMO_TOPICS[0]
  );
};

const extractRecords = (payload) => {
  if (Array.isArray(payload)) return payload;
  return [payload?.records, payload?.list, payload?.departments].find(Array.isArray) || [];
};

export const createDemoDepartments = (periodValue = '2026-06') =>
  DEMO_TOPICS.map((topic) => ({
    ...clone(topic),
    periodValue: normalizePeriod(periodValue),
    isDemo: true,
  }));

export const createDemoDepartment = (departmentKey = 'demo-water', periodValue = '2026-06') => {
  const topic = topicFor(departmentKey);
  const preset = DETAIL_PRESETS[topic.id] || DETAIL_PRESETS['demo-water'];

  return {
    ...clone(topic),
    subtitle: preset.subtitle,
    periodValue: normalizePeriod(periodValue),
    isDemo: true,
    keyIndicators: clone(preset.keyIndicators),
    trendMetricName: preset.trendMetricName,
    trendSeries: trendSeries(preset.trendValues, periodValue),
    reportingQuality: clone(QUALITY),
  };
};

export const resolveDepartmentCollection = (payload, periodValue = '2026-06') => {
  const records = extractRecords(payload).filter(
    (record) => record && (record.id !== undefined || String(record.name || '').trim()),
  );
  return records.length ? clone(records) : createDemoDepartments(periodValue);
};

export const resolveDepartmentDetail = (
  payload,
  departmentKey = 'demo-water',
  periodValue = '2026-06',
) => {
  const hasBusinessIdentity =
    payload && (payload.id !== undefined || String(payload.name || '').trim());
  return hasBusinessIdentity ? clone(payload) : createDemoDepartment(departmentKey, periodValue);
};

export const fallbackDepartmentCover = (department, index = 0) =>
  department?.cover ||
  department?.coverUrl ||
  DEMO_TOPICS[index % DEMO_TOPICS.length]?.cover ||
  TOPIC_COVERS.development;
