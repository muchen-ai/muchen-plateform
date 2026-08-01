const MAX_ROUTE_VALUE_LENGTH = 2048;

const template = Object.freeze({
  id: 'fixed-asset-investment',
  title: '预警详情',
  indicatorName: '固定资产投资增长率',
  periodValue: '2026-06',
  periodLabel: '2026年6月',
  currentValue: '3.6',
  currentUnit: '%',
  changeSummary: '环比下降1.2个百分点 · 连续3个月回落',
  targetValue: '6.0%',
  targetMeta: '低2.4pp',
  historyPercentile: '18%',
  historyMeta: '近3年偏低',
  impactLevel: '高',
  impactMeta: '需立即处置',
  confidence: '91%',
  responsibleDepartment: '市发展改革委',
  trend: Object.freeze({
    title: '异常趋势',
    scope: '近6个月',
    actualLabel: '实际增速',
    targetLabel: '年度目标',
    targetValue: 8,
    yTicks: Object.freeze([12, 9, 6, 3, 0]),
    months: Object.freeze(['1月', '2月', '3月', '4月', '5月', '6月']),
    values: Object.freeze([8.6, 7.8, 6.7, 5.8, 4.7, 3.6]),
  }),
  causes: Object.freeze([
    Object.freeze({
      label: '项目转化偏慢',
      text: '部分省列重大项目尚未形成有效投资。',
    }),
    Object.freeze({
      label: '基数效应',
      text: '去年同期制造业技改投资集中入库。',
    }),
    Object.freeze({
      label: '资金到位偏慢',
      text: '6月项目资金到位率低于序时进度。',
    }),
  ]),
  actions: Object.freeze([
    '核查未开工重大项目清单，明确开工节点和责任人。',
    '对资金到位率低于70%的项目开展专项调度。',
    '3个工作日内回填处置进展，AI将持续跟踪变化。',
  ]),
});

const getOwnString = (query, key) => {
  if (!query || typeof query !== 'object' || !Object.hasOwn(query, key)) return '';
  const value = query[key];
  if (typeof value !== 'string' || value.length > MAX_ROUTE_VALUE_LENGTH) return '';

  try {
    const decodedValue = decodeURIComponent(value);
    return decodedValue.length <= MAX_ROUTE_VALUE_LENGTH ? decodedValue : '';
  } catch {
    return '';
  }
};

const formatPeriodLabel = (periodValue) => {
  const match = /^(\d{4})-(\d{2})$/.exec(periodValue);
  if (!match) return template.periodLabel;
  return `${match[1]}年${Number(match[2])}月`;
};

const cloneFrozenRows = (rows) => Object.freeze(rows.map((row) => Object.freeze({ ...row })));

export const createAlertDetailFixture = (options = {}) => {
  const routeId = getOwnString(options, 'id');
  const routePeriodValue = getOwnString(options, 'periodValue');
  const id = routeId === template.id ? routeId : template.id;
  const periodValue =
    routePeriodValue === template.periodValue ? routePeriodValue : template.periodValue;

  return Object.freeze({
    ...template,
    id,
    periodValue,
    periodLabel: formatPeriodLabel(periodValue),
    trend: Object.freeze({
      ...template.trend,
      yTicks: Object.freeze([...template.trend.yTicks]),
      months: Object.freeze([...template.trend.months]),
      values: Object.freeze([...template.trend.values]),
    }),
    causes: cloneFrozenRows(template.causes),
    actions: Object.freeze([...template.actions]),
  });
};
