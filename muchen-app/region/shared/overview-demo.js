const DEMO_INDICATORS = Object.freeze([
  Object.freeze({ code: 'industry-growth', name: '工业增加值', yearOnYear: 6.8 }),
  Object.freeze({ code: 'fixed-investment', name: '固定资产投资', yearOnYear: 8.5 }),
  Object.freeze({ code: 'retail-sales', name: '社会消费品零售总额', yearOnYear: 5.4 }),
]);

const DEMO_ALERTS = Object.freeze([
  Object.freeze({
    id: 'demo-housing-risk',
    time: '09:36',
    severity: 'critical',
    title: '部分房地产项目去化周期延长',
    type: '住建局',
  }),
  Object.freeze({
    id: 'demo-finance-risk',
    time: '08:15',
    severity: 'warning',
    title: '小微企业融资需求偏弱',
    type: '金融局',
  }),
]);

const DEMO_TOPICS = Object.freeze([
  Object.freeze({ id: 'demo-water', name: '水利局', completionRate: 100, isDemo: true }),
  Object.freeze({ id: 'demo-investment', name: '招商局', completionRate: 100, isDemo: true }),
  Object.freeze({ id: 'demo-statistics', name: '统计局', completionRate: 100, isDemo: true }),
  Object.freeze({ id: 'demo-development', name: '发改委', completionRate: 100, isDemo: true }),
]);

const PERIODS = Object.freeze(['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06']);
const TREND_VALUES = Object.freeze([
  Object.freeze([45, 50, 53, 54, 51, 57]),
  Object.freeze([52, 60, 63, 66, 64, 68]),
  Object.freeze([68, 76, 74, 82, 80, 87]),
]);

const cloneRecord = (record) => ({ ...record });

export function hasOverviewContent(overview = {}) {
  return ['headlineIndicators', 'alerts', 'topics'].some(
    (key) => Array.isArray(overview[key]) && overview[key].length > 0,
  );
}

export function createDemoOverview(periodValue = '2026-06') {
  return {
    status: 'demo',
    periodValue,
    headlineIndicators: DEMO_INDICATORS.map(cloneRecord),
    alerts: DEMO_ALERTS.map(cloneRecord),
    topics: DEMO_TOPICS.map(cloneRecord),
    insight: {
      summary: '工业增加值累计同比增长 6.8%，高于去年同期 0.7 个百分点。',
      sourceLabel: '数据来源：市统计局 · 2026-07-22',
    },
    reportingQuality: {
      completionRate: 76,
      submitted: 38,
      total: 50,
      deadlineLabel: '截至 07-23 09:30',
    },
  };
}

export function createDemoTrendSeries() {
  const annotations = Object.freeze({
    2: Object.freeze({ annotation: '6.8%', annotationName: '工业增加值' }),
    3: Object.freeze({ annotation: '8.5%', annotationName: '固定资产投资' }),
    5: Object.freeze({ annotation: '5.4%', annotationName: '社会消费品零售总额' }),
  });

  return ['2024年', '2025年', '2026年'].map((name, seriesIndex) => ({
    code: `demo-${2024 + seriesIndex}`,
    name,
    points: PERIODS.map((periodValue, pointIndex) => ({
      periodValue,
      value: TREND_VALUES[seriesIndex][pointIndex],
      ...(seriesIndex === 2 ? annotations[pointIndex] || {} : {}),
    })),
  }));
}
