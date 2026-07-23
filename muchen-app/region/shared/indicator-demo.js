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

export const createDemoIndicators = () =>
  DEMO_INDICATORS.map((record) => Object.freeze({ ...record }));

export const createIndicatorSummary = (records = []) => {
  const total = records.length;
  const available = records.filter(hasValue).length;
  const missing = Math.max(0, total - available);
  const completionRate = total ? Math.round((available / total) * 100) : 0;

  return Object.freeze({ total, available, missing, completionRate });
};
