const DEMO_INDICATORS = Object.freeze([
  {
    code: 'GDP',
    name: '地区生产总值',
    departmentName: '统计局',
    unit: '亿元',
    value: 1296.5,
    dataType: 'number',
    filledCount: 12,
    totalCount: 12,
  },
  {
    code: 'PRIMARY_INDUSTRY',
    name: '第一产业增加值',
    departmentName: '农业农村局',
    unit: '亿元',
    value: 83.2,
    dataType: 'number',
    filledCount: 12,
    totalCount: 12,
  },
  {
    code: 'SECONDARY_INDUSTRY',
    name: '第二产业增加值',
    departmentName: '工业和信息化局',
    unit: '亿元',
    value: 548.6,
    dataType: 'number',
    filledCount: 12,
    totalCount: 12,
  },
  {
    code: 'TERTIARY_INDUSTRY',
    name: '第三产业增加值',
    departmentName: '统计局',
    unit: '亿元',
    value: 664.7,
    dataType: 'number',
    filledCount: 12,
    totalCount: 12,
  },
  {
    code: 'INDUSTRIAL_GROWTH',
    name: '规模以上工业增加值增速',
    departmentName: '工业和信息化局',
    unit: '%',
    value: 6.8,
    dataType: 'percent',
    filledCount: 11,
    totalCount: 12,
  },
  {
    code: 'FIXED_ASSET_INVESTMENT',
    name: '固定资产投资增速',
    departmentName: '发展和改革委员会',
    unit: '%',
    value: 8.5,
    dataType: 'percent',
    filledCount: 12,
    totalCount: 12,
  },
  {
    code: 'RETAIL_SALES',
    name: '社会消费品零售总额增速',
    departmentName: '商务局',
    unit: '%',
    value: 5.4,
    dataType: 'percent',
    filledCount: 12,
    totalCount: 12,
  },
  {
    code: 'WATER_RESOURCES',
    name: '水资源总量',
    departmentName: '水利局',
    unit: '亿立方米',
    value: null,
    dataType: 'number',
    filledCount: 9,
    totalCount: 12,
  },
  {
    code: 'GENERAL_PUBLIC_REVENUE',
    name: '一般公共预算收入',
    departmentName: '财政局',
    unit: '亿元',
    value: 24.66,
    dataType: 'number',
    filledCount: 12,
    totalCount: 12,
  },
  {
    code: 'HEALTH_BEDS',
    name: '每千人医疗卫生机构床位数',
    departmentName: '卫生健康委员会',
    unit: '张',
    value: null,
    dataType: 'number',
    filledCount: 8,
    totalCount: 12,
  },
]);

const hasValue = (record) =>
  record?.value !== null && record?.value !== undefined && String(record.value).trim() !== '';

const DEMO_CHANGES = Object.freeze({
  GDP: Object.freeze({ yearOnYear: 6.8, monthOnMonth: 1.2 }),
  PRIMARY_INDUSTRY: Object.freeze({ yearOnYear: 3.6, monthOnMonth: 0.8 }),
  SECONDARY_INDUSTRY: Object.freeze({ yearOnYear: 7.1, monthOnMonth: 0.9 }),
  TERTIARY_INDUSTRY: Object.freeze({ yearOnYear: 6.5, monthOnMonth: 1.4 }),
  INDUSTRIAL_GROWTH: Object.freeze({ yearOnYear: 0.7, monthOnMonth: 0.3 }),
  FIXED_ASSET_INVESTMENT: Object.freeze({ yearOnYear: 1.4, monthOnMonth: -0.2 }),
  RETAIL_SALES: Object.freeze({ yearOnYear: 0.9, monthOnMonth: 0.5 }),
  WATER_RESOURCES: Object.freeze({ yearOnYear: null, monthOnMonth: null }),
  GENERAL_PUBLIC_REVENUE: Object.freeze({ yearOnYear: 4.9, monthOnMonth: 1.1 }),
  HEALTH_BEDS: Object.freeze({ yearOnYear: null, monthOnMonth: null }),
});

const createTrend = (value, index) => {
  if (!Number.isFinite(Number(value))) return [];
  const numericValue = Number(value);
  const ratios = [0.78, 0.84, 0.89, 0.92, 0.96, 1];

  return ratios.map((ratio, periodIndex) =>
    Number((numericValue * ratio + index * periodIndex * 0.01).toFixed(2)),
  );
};

export const createDemoIndicators = () =>
  DEMO_INDICATORS.map((record, index) =>
    Object.freeze({
      ...record,
      ...(DEMO_CHANGES[record.code] || {}),
      trend: Object.freeze(createTrend(record.value, index)),
    }),
  );

export const createDemoIndicatorDetail = (code = 'GDP') => {
  const indicator =
    createDemoIndicators().find((item) => item.code === code) || createDemoIndicators()[0];
  const periods = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'];
  const history = periods.map((periodValue, index) =>
    Object.freeze({
      periodValue,
      value: indicator.trend[index],
      source: indicator.departmentName,
    }),
  );

  return Object.freeze({
    ...indicator,
    department: Object.freeze({ name: indicator.departmentName }),
    sourceDepartment: indicator.departmentName,
    sourceSystem: '区域指标采集平台',
    reportingType: '月报',
    latestPeriod: '2026-06',
    history: Object.freeze(history),
    missingDepartments: Object.freeze([]),
  });
};

export const createIndicatorTrendSeries = (history = [], { isDemo = false } = {}) => {
  const currentPoints = history
    .map((item, index) => {
      const source = typeof item === 'object' ? item : { periodValue: `第${index + 1}期`, value: item };
      const value = Number(source.value);
      return Number.isFinite(value) ? { ...source, value } : null;
    })
    .filter(Boolean);

  if (!currentPoints.length) return [];
  if (!isDemo) {
    return [{ code: 'actual', name: '实际值', points: currentPoints }];
  }

  const createComparisonSeries = (name, ratio) => ({
    code: name,
    name,
    points: currentPoints.map((item) => ({
      ...item,
      value: Number((item.value * ratio).toFixed(2)),
    })),
  });

  return [
    createComparisonSeries('2024年', 0.78),
    createComparisonSeries('2025年', 0.9),
    { code: '2026', name: '2026年', points: currentPoints },
  ];
};

export const createIndicatorSummary = (records = []) => {
  const total = records.length;
  const available = records.filter(hasValue).length;
  const missing = Math.max(0, total - available);
  const completionRate = total ? Math.round((available / total) * 100) : 0;

  return Object.freeze({ total, available, missing, completionRate });
};
