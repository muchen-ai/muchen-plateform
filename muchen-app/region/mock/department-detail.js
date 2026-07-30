const freezeRecords = (records) =>
  Object.freeze(records.map((record) => Object.freeze({ ...record })));

const MAX_ROUTE_OPTION_LENGTH = 128;

export const readBoundedOwnString = (
  options,
  key,
  fallback = '',
  maxLength = MAX_ROUTE_OPTION_LENGTH,
) => {
  if (
    !options ||
    typeof options !== 'object' ||
    !Object.prototype.hasOwnProperty.call(options, key)
  ) {
    return fallback;
  }
  const value = options[key];
  return typeof value === 'string' && value.length <= maxLength ? value : fallback;
};

export const safeDecodeRouteId = (value, fallback = 'demo-statistics') => {
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_ROUTE_OPTION_LENGTH) {
    return fallback;
  }
  try {
    const decoded = decodeURIComponent(value);
    return decoded.length > 0 && decoded.length <= MAX_ROUTE_OPTION_LENGTH ? decoded : fallback;
  } catch {
    return fallback;
  }
};

export const createStatisticsDepartmentFixture = () =>
  Object.freeze({
    header: Object.freeze({
      title: '市统计局',
      subtitle: '责任部门数据资产画像',
      timeliness: '及时率96%',
    }),
    profile: Object.freeze({
      name: '白银市统计局',
      responsibilityCount: 27,
      updatedAt: '2026-07-26 18:20',
    }),
    summary: freezeRecords([
      { label: '按期更新', value: 26, note: '96.3%', tone: 'primary' },
      { label: '待核验', value: 1, note: '需在2日内完成', tone: 'warning' },
      { label: '数据质量', value: 92, note: '优秀', tone: 'positive' },
    ]),
    categories: freezeRecords([
      { key: 'macro', name: '宏观经济', count: 12, icon: 'bars' },
      { key: 'population', name: '人口就业', count: 6, icon: 'staff', iconSize: 34 },
      { key: 'market', name: '市场价格', count: 4, icon: 'shop' },
      { key: 'bulletin', name: '统计公报', count: 5, icon: 'list', iconSize: 34 },
    ]),
    updates: freezeRecords([
      {
        code: 'GDP',
        name: '地区生产总值',
        meta: '季度 · 单位：亿元',
        value: '1,258.4',
        change: '+6.8%',
        status: '正常',
        statusTone: 'normal',
      },
      {
        code: 'INDUSTRIAL_GROWTH',
        name: '规模以上工业增加值增速',
        meta: '月度 · 单位：%',
        value: '10.2',
        change: '+1.9pp',
        status: '正常',
        statusTone: 'normal',
      },
      {
        code: 'FIXED_ASSET_INVESTMENT',
        name: '固定资产投资增长率',
        meta: '月度 · 单位：%',
        value: '3.6',
        change: '-1.2pp',
        status: '预警',
        statusTone: 'warning',
      },
      {
        code: 'PUBLIC_BUDGET_REVENUE',
        name: '一般公共预算收入',
        meta: '月度 · 单位：亿元',
        value: '34.7',
        change: '+5.1%',
        status: '正常',
        statusTone: 'normal',
      },
      {
        code: 'CPI',
        name: '居民消费价格指数',
        meta: '月度 · 单位：%',
        value: '0.4',
        change: '+0.2pp',
        status: '关注',
        statusTone: 'attention',
      },
    ]),
    contact: Object.freeze({
      name: '王老师',
      deadline: '省统计局发布后更新',
    }),
  });
