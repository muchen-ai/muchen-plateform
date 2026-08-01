const MAX_ROUTE_VALUE_LENGTH = 2048;

const deepFreeze = (value) => {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  Object.values(value).forEach(deepFreeze);
  return value;
};

const readOwnDecodedString = (options, key) => {
  if (
    !options ||
    typeof options !== 'object' ||
    !Object.prototype.hasOwnProperty.call(options, key)
  ) {
    return '';
  }

  const value = options[key];
  if (typeof value !== 'string' || value.length > MAX_ROUTE_VALUE_LENGTH) return '';

  try {
    const decodedValue = decodeURIComponent(value).trim();
    if (
      decodedValue.length === 0 ||
      decodedValue.length > MAX_ROUTE_VALUE_LENGTH ||
      /[\u0000-\u001f\u007f]/.test(decodedValue)
    ) {
      return '';
    }
    return decodedValue;
  } catch {
    return '';
  }
};

const normalizeLevel = (value) =>
  ['all', 'urgent', 'high', 'watch'].includes(value) ? value : 'all';

const createFixture = (initialLevel) => ({
  scene: 'overview',
  initialLevel,
  summary: {
    pending: 6,
    todayAdded: 2,
    disposedThisMonth: 18,
    updatedAt: '10:20',
    averageDays: '1.6天',
  },
  analysis:
    '投资端出现连续性回落信号，若7月无新增项目开工，三季度目标完成压力将加大。',
  tabs: [
    { label: '全部预警', level: 'all', count: 32 },
    { label: '紧急', level: 'urgent', count: 1 },
    { label: '较高', level: 'high', count: 5 },
    { label: '关注', level: 'watch', count: 26 },
  ],
  alerts: [
    {
      id: 'fixed-asset-investment',
      level: 'urgent',
      label: '紧急',
      status: '待处置',
      title: '固定资产投资增长率连续回落',
      value: '3.6%',
      delta: '低于目标2.4pp',
      department: '市发展改革委',
      time: '07-27 10:20',
      action: '查看并处置',
    },
    {
      id: 'investment-arrival',
      level: 'high',
      label: '较高',
      status: '待处置',
      title: '招商资金到位率低于序时进度',
      value: '64.2%',
      delta: '低于序时8.1pp',
      department: '市经济合作局',
      time: '07-27 10:23',
      action: '查看并处置',
    },
    {
      id: 'pm25-monthly',
      level: 'high',
      label: '较高',
      status: '待处置',
      title: 'PM2.5月均浓度环比上升',
      value: '31μg/m³',
      delta: '环比+12.4%',
      department: '市生态环境局',
      time: '07-27 10:26',
      action: '查看并处置',
    },
    {
      id: 'hotline-appeals',
      level: 'watch',
      label: '关注',
      status: '待处置',
      title: '12345热点诉求连续三日上升',
      value: '486件',
      delta: '较日均+18.6%',
      department: '市政务服务中心',
      time: '07-27 10:29',
      action: '查看并处置',
    },
  ],
});

const createDisposedFixture = (initialLevel) => {
  const fixture = createFixture(initialLevel);
  const tabCounts = { all: 31, urgent: 0, high: 5, watch: 26 };

  return {
    ...fixture,
    scene: 'disposed',
    summary: {
      ...fixture.summary,
      pending: 5,
      pendingMeta: '较处置前减少1条',
    },
    analysis: '紧急风险已转入处置，当前重点关注招商到位率与空气质量。',
    tabs: fixture.tabs.map((tab) => ({ ...tab, count: tabCounts[tab.level] })),
    alerts: fixture.alerts.map((alert, index) =>
      index === 0
        ? {
            ...alert,
            level: 'processing',
            visualLevel: 'urgent',
            status: '处理中',
            action: '查看处置进度',
          }
        : { ...alert },
    ),
  };
};

export const createAlertOverviewFixture = (options = {}) => {
  const requestedLevel = readOwnDecodedString(options, 'level');
  const requestedScene = readOwnDecodedString(options, 'prototypeScene');
  const isDisposedScene = requestedScene === 'disposed';
  const initialLevel = normalizeLevel(
    requestedLevel || (isDisposedScene ? 'all' : requestedScene),
  );
  const fixture = isDisposedScene
    ? createDisposedFixture(initialLevel)
    : createFixture(initialLevel);
  return deepFreeze(fixture);
};
