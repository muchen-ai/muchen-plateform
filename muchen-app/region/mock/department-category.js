const MAX_ROUTE_VALUE_LENGTH = 128;

const departmentCategoryTemplate = Object.freeze({
  header: Object.freeze({
    title: '宏观经济',
    subtitle: '市统计局 / 子分类',
    badge: '12项',
  }),
  completeness: Object.freeze({
    label: '数据完整度',
    value: '98.6%',
    note: '12项指标中11项已更新',
  }),
  filters: Object.freeze([
    Object.freeze({ key: 'all', label: '全部', catalogCount: 12 }),
    Object.freeze({ key: 'quarter', label: '季度', catalogCount: 8 }),
    Object.freeze({ key: 'month', label: '月度', catalogCount: 4 }),
  ]),
  // The approved viewport is an eight-row preview of the twelve-item indicator catalog.
  indicators: Object.freeze([
    Object.freeze({
      code: 'GDP',
      name: '地区生产总值',
      frequency: 'quarter',
      meta: '季度 · 单位：亿元',
      value: '1,258.4',
      change: '+6.8%',
      status: '正常',
      statusTone: 'normal',
    }),
    Object.freeze({
      code: 'INDUSTRIAL_GROWTH',
      name: '规模以上工业增加值增速',
      frequency: 'month',
      meta: '月度 · 单位：%',
      value: '10.2',
      change: '+1.9pp',
      status: '正常',
      statusTone: 'normal',
    }),
    Object.freeze({
      code: 'FIXED_ASSET_INVESTMENT',
      name: '固定资产投资增长率',
      frequency: 'month',
      meta: '月度 · 单位：%',
      value: '3.6',
      change: '-1.2pp',
      status: '预警',
      statusTone: 'warning',
    }),
    Object.freeze({
      code: 'PUBLIC_BUDGET_REVENUE',
      name: '一般公共预算收入',
      frequency: 'month',
      meta: '月度 · 单位：亿元',
      value: '34.7',
      change: '+5.1%',
      status: '正常',
      statusTone: 'normal',
    }),
    Object.freeze({
      code: 'CPI',
      name: '居民消费价格指数',
      frequency: 'month',
      meta: '月度 · 单位：%',
      value: '0.4',
      change: '+0.2pp',
      status: '关注',
      statusTone: 'attention',
    }),
    Object.freeze({
      code: 'MAJOR_PROJECT_INVESTMENT',
      name: '省列重大项目完成投资',
      frequency: 'month',
      meta: '月度 · 单位：亿元',
      value: '186.3',
      change: '+8.7%',
      status: '正常',
      statusTone: 'normal',
    }),
    Object.freeze({
      code: 'GOOD_AIR_DAYS_RATIO',
      name: '空气质量优良天数比例',
      frequency: 'month',
      meta: '月度 · 单位：%',
      value: '89.6',
      change: '+2.1pp',
      status: '正常',
      statusTone: 'normal',
    }),
    Object.freeze({
      code: 'DIGITAL_GOVERNMENT_SCORE',
      name: '部门数字政府服务能力得分',
      frequency: 'month',
      meta: '月度 · 单位：分',
      value: '91.8',
      change: '+3.2',
      status: '正常',
      statusTone: 'normal',
    }),
  ]),
  rule: Object.freeze({
    title: '更新规则',
    description: '季度数据以省统计局发布时间为主；月度数据在发布后2个工作日内完成更新。',
  }),
});

const cloneFrozenObject = (value) => Object.freeze({ ...value });

const cloneFrozenRecords = (records) =>
  Object.freeze(records.map((record) => cloneFrozenObject(record)));

const readOwnDecodedString = (options, key, fallback = '') => {
  if (!options || typeof options !== 'object' || !Object.hasOwn(options, key)) {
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

const normalizeFilter = (value) =>
  departmentCategoryTemplate.filters.some((filter) => filter.key === value) ? value : 'all';

export const createDepartmentCategoryFixture = (options = {}) => {
  const prototypeScene = readOwnDecodedString(options, 'prototypeScene', 'macroeconomy');
  const category = readOwnDecodedString(options, 'category', prototypeScene);
  const filter = readOwnDecodedString(options, 'filter', 'all');
  const isMacroeconomy = category === 'macroeconomy' || category === 'macro';

  return Object.freeze({
    header: cloneFrozenObject(departmentCategoryTemplate.header),
    completeness: cloneFrozenObject(departmentCategoryTemplate.completeness),
    filters: cloneFrozenRecords(departmentCategoryTemplate.filters),
    indicators: cloneFrozenRecords(departmentCategoryTemplate.indicators),
    rule: cloneFrozenObject(departmentCategoryTemplate.rule),
    initialFilter: isMacroeconomy ? normalizeFilter(filter) : 'all',
  });
};
