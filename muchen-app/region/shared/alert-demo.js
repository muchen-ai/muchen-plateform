const DEMO_ALERTS = Object.freeze([
  Object.freeze({
    id: 'demo-housing-risk',
    dateLabel: '今天',
    time: '09:36',
    reportedAt: '2026-07-23 09:36',
    severity: 'critical',
    title: '部分房地产项目去化周期延长',
    departmentName: '住建局',
    impactScope: '兰州市全域',
    description: '近三月商品房去化周期持续上升，库存去化压力较大，需关注市场风险。',
    duplicateIndicator: '商品房去化周期',
    indicatorName: '商品房去化周期（月）',
    indicatorCode: 'housing-destock-cycle',
    metrics: Object.freeze([
      Object.freeze({ label: '商品房去化周期（月）', value: '18.2', tone: 'primary' }),
      Object.freeze({ label: '较上月', value: '+2.4', tone: 'danger' }),
      Object.freeze({ label: '较去年同期', value: '+5.1', tone: 'danger' }),
    ]),
    trendValues: Object.freeze([12.4, 13.5, 15.2, 16, 17, 18.2]),
    advice: '建议加强库存去化政策支持，关注重点区域、重点项目的去化情况。',
  }),
  Object.freeze({
    id: 'demo-finance-risk',
    dateLabel: '今天',
    time: '08:15',
    reportedAt: '2026-07-23 08:15',
    severity: 'warning',
    title: '小微企业融资需求偏弱',
    departmentName: '金融局',
    impactScope: '重点企业',
    description: '小微企业贷款余额增速低于全市同期水平，融资活跃度有所回落。',
    duplicateIndicator: '普惠小微贷款余额',
    indicatorName: '普惠小微贷款增速（%）',
    metrics: Object.freeze([
      Object.freeze({ label: '普惠小微贷款增速（%）', value: '6.3', tone: 'primary' }),
      Object.freeze({ label: '较上月', value: '-0.8', tone: 'warning' }),
      Object.freeze({ label: '较去年同期', value: '-1.6', tone: 'warning' }),
    ]),
    trendValues: Object.freeze([8.9, 8.5, 7.8, 7.1, 6.8, 6.3]),
    advice: '建议加大银企对接力度，跟踪重点行业小微企业融资需求变化。',
  }),
  Object.freeze({
    id: 'demo-industry-risk',
    dateLabel: '昨天',
    time: '16:40',
    reportedAt: '2026-07-22 16:40',
    severity: 'warning',
    title: '工业企业利润增速趋回落',
    departmentName: '工信局',
    impactScope: '规上工业',
    description: '利润增速连续两月回落，需关注成本端压力与重点行业订单变化。',
    duplicateIndicator: '规模以上工业企业利润总额',
    indicatorName: '规上工业利润增速（%）',
    metrics: Object.freeze([
      Object.freeze({ label: '规上工业利润增速（%）', value: '4.7', tone: 'primary' }),
      Object.freeze({ label: '较上月', value: '-1.1', tone: 'warning' }),
      Object.freeze({ label: '较去年同期', value: '+0.6', tone: 'primary' }),
    ]),
    trendValues: Object.freeze([3.4, 4.1, 5.6, 6.2, 5.8, 4.7]),
    advice: '建议跟踪原材料价格与重点企业订单，及时协调解决生产经营困难。',
  }),
  Object.freeze({
    id: 'demo-confidence-risk',
    dateLabel: '昨天',
    time: '10:20',
    reportedAt: '2026-07-22 10:20',
    severity: 'info',
    title: '居民消费信心指数小幅下降',
    departmentName: '商务局',
    impactScope: '全市居民',
    description: '消费信心指数较上月下降 0.6 个百分点，服务消费仍保持韧性。',
    duplicateIndicator: '消费信心指数',
    indicatorName: '居民消费信心指数',
    metrics: Object.freeze([
      Object.freeze({ label: '居民消费信心指数', value: '98.5', tone: 'primary' }),
      Object.freeze({ label: '较上月', value: '-0.6', tone: 'warning' }),
      Object.freeze({ label: '较去年同期', value: '+1.2', tone: 'primary' }),
    ]),
    trendValues: Object.freeze([96.2, 97.4, 98.1, 99, 99.1, 98.5]),
    advice: '建议持续监测重点消费场景，稳定大宗消费与服务消费市场预期。',
  }),
  Object.freeze({
    id: 'demo-retail-risk',
    dateLabel: '7月21日',
    time: '14:10',
    reportedAt: '2026-07-21 14:10',
    severity: 'warning',
    title: '限额以上零售额增速放缓',
    departmentName: '商务局',
    impactScope: '限上商贸',
    description: '限额以上零售额增速较上期放缓，汽车类消费贡献有所下降。',
    duplicateIndicator: '限额以上单位零售额',
    indicatorName: '限上零售额增速（%）',
    metrics: Object.freeze([
      Object.freeze({ label: '限上零售额增速（%）', value: '5.2', tone: 'primary' }),
      Object.freeze({ label: '较上月', value: '-1.3', tone: 'warning' }),
      Object.freeze({ label: '较去年同期', value: '+0.4', tone: 'primary' }),
    ]),
    trendValues: Object.freeze([4.2, 5, 5.7, 6.8, 6.5, 5.2]),
    advice: '建议关注汽车、家电等重点品类，结合消费季活动释放市场潜力。',
  }),
  Object.freeze({
    id: 'demo-investment-risk',
    dateLabel: '7月21日',
    time: '09:05',
    reportedAt: '2026-07-21 09:05',
    severity: 'critical',
    title: '重点项目投资完成率低于时序',
    departmentName: '发改委',
    impactScope: '重点项目',
    description: '部分重点项目投资完成率低于时序进度，需加快前期要素保障。',
    duplicateIndicator: '重点项目投资完成率',
    indicatorName: '重点项目投资完成率（%）',
    metrics: Object.freeze([
      Object.freeze({ label: '重点项目投资完成率（%）', value: '43.6', tone: 'primary' }),
      Object.freeze({ label: '低于时序', value: '-6.4', tone: 'danger' }),
      Object.freeze({ label: '涉及项目', value: '12', tone: 'danger' }),
    ]),
    trendValues: Object.freeze([8.2, 15.4, 23.6, 31.1, 37.8, 43.6]),
    advice: '建议逐项梳理滞后原因，强化重点项目用地、资金与审批要素保障。',
  }),
]);

const MONTH_LABELS = Object.freeze(['1月', '2月', '3月', '4月', '5月', '6月']);

const firstValue = (...values) =>
  values.find((value) => value !== null && value !== undefined && String(value).trim() !== '');

const normalizeSeverity = (value) => {
  const token = String(value || '')
    .trim()
    .toLocaleLowerCase();
  if (
    ['critical', 'high', 'higher', 'major', 'red', '较高风险', '高风险', '严重'].some(
      (item) => token === item || token.includes(item),
    )
  ) {
    return 'critical';
  }
  if (
    ['warning', 'medium', 'middle', 'orange', '中等风险', '中风险', '需关注'].some(
      (item) => token === item || token.includes(item),
    )
  ) {
    return 'warning';
  }
  return 'info';
};

const extractTime = (value) => {
  const match = String(value || '').match(/(?:T|\s)?(\d{2}:\d{2})(?::\d{2})?/);
  return match?.[1] || '--:--';
};

const metricValue = (value, { signed = false } = {}) => {
  if (value === null || value === undefined || String(value).trim() === '') return '--';
  if (typeof value === 'number') return `${signed && value > 0 ? '+' : ''}${value}`;
  return String(value);
};

const metricTone = (value) => {
  const tone = String(value || '').trim();
  return ['primary', 'danger', 'warning', 'neutral'].includes(tone) ? tone : 'neutral';
};

const cloneMetric = (metric) => ({ ...metric });

export function createDemoAlerts(periodValue = '2026-06') {
  return DEMO_ALERTS.map((alert) => ({
    ...alert,
    periodValue,
    isDemo: true,
    metrics: alert.metrics.map(cloneMetric),
    trendValues: [...alert.trendValues],
    monthLabels: [...MONTH_LABELS],
  }));
}

export function extractAlertRecords(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.list)) return payload.list;
  return [];
}

export function normalizeAlertRecord(record = {}, index = 0) {
  const occurredAt = firstValue(
    record.reportedAt,
    record.warningTime,
    record.alertTime,
    record.occurredAt,
    record.createdAt,
    record.created_at,
  );
  return {
    ...record,
    id: String(firstValue(record.id, record.alertId, record.warningId, `alert-${index + 1}`)),
    title: String(firstValue(record.title, record.alertTitle, record.name, '未命名预警')),
    severity: normalizeSeverity(
      firstValue(record.severity, record.riskLevel, record.level, record.alertLevel),
    ),
    departmentName: String(
      firstValue(
        record.departmentName,
        record.department,
        record.deptName,
        record.type,
        '相关部门',
      ),
    ),
    description: String(
      firstValue(record.description, record.content, record.summary, record.reason, '暂无预警描述'),
    ),
    duplicateIndicator: String(
      firstValue(
        record.duplicateIndicator,
        record.indicatorName,
        record.indicatorCode,
        record.metricName,
        '综合监测指标',
      ),
    ),
    impactScope: String(firstValue(record.impactScope, record.scope, record.regionName, '全域')),
    occurredAt: occurredAt ? String(occurredAt) : '',
    dateLabel: String(firstValue(record.dateLabel, record.dayLabel, '今天')),
    time: String(firstValue(record.time, extractTime(occurredAt))),
    isDemo: record.isDemo === true,
  };
}

export function createAlertGroups(records = []) {
  return records.reduce((groups, record) => {
    const label = String(record?.dateLabel || '今天');
    const existingIndex = groups.findIndex((group) => group.label === label);
    if (existingIndex < 0) return [...groups, { label, records: [record] }];
    return groups.map((group, index) =>
      index === existingIndex ? { ...group, records: [...group.records, record] } : group,
    );
  }, []);
}

export function normalizeAlertDetail(record = {}, periodValue = '2026-06') {
  const normalized = normalizeAlertRecord(record);
  const suppliedMetrics = Array.isArray(record.metrics) ? record.metrics : [];
  const indicatorName = String(
    firstValue(record.indicatorName, record.duplicateIndicator, normalized.duplicateIndicator),
  );
  const metrics = suppliedMetrics.length
    ? suppliedMetrics.map((metric) => ({
        ...metric,
        label: String(firstValue(metric.label, metric.name, '监测值')),
        value: metricValue(firstValue(metric.value, metric.currentValue)),
        tone: metricTone(firstValue(metric.tone, 'neutral')),
      }))
    : [
        {
          label: indicatorName,
          value: metricValue(firstValue(record.currentValue, record.indicatorValue, record.value)),
          tone: 'primary',
        },
        {
          label: '较上月',
          value: metricValue(firstValue(record.monthOnMonth, record.mom, record.monthChange), {
            signed: true,
          }),
          tone: metricTone(firstValue(record.monthOnMonthTone, record.momTone, 'neutral')),
        },
        {
          label: '较去年同期',
          value: metricValue(firstValue(record.yearOnYear, record.yoy, record.yearChange), {
            signed: true,
          }),
          tone: metricTone(firstValue(record.yearOnYearTone, record.yoyTone, 'neutral')),
        },
      ];
  const rawTrend = firstValue(record.trendValues, record.trend, record.trendPoints, []);
  const trendValues = (Array.isArray(rawTrend) ? rawTrend : [])
    .map((point) =>
      Number(typeof point === 'object' ? firstValue(point.value, point.currentValue) : point),
    )
    .filter(Number.isFinite);
  const reportedAt = String(
    firstValue(
      record.reportedAt,
      record.warningTime,
      record.alertTime,
      normalized.occurredAt,
      '时间待更新',
    ),
  );

  return {
    ...normalized,
    periodValue: String(firstValue(record.periodValue, periodValue)),
    reportedAt,
    indicatorName,
    metrics,
    trendValues,
    monthLabels: Array.isArray(record.monthLabels)
      ? [...record.monthLabels]
      : MONTH_LABELS.slice(0, trendValues.length),
    advice: String(
      firstValue(
        record.advice,
        record.disposalSuggestion,
        record.suggestion,
        '建议持续跟踪相关指标变化，及时研判并采取针对性措施。',
      ),
    ),
  };
}

export function createDemoAlertDetail(id = '', periodValue = '2026-06') {
  const alert = DEMO_ALERTS.find((item) => String(item.id) === String(id)) || DEMO_ALERTS[0];
  return normalizeAlertDetail(
    {
      ...alert,
      metrics: alert.metrics.map(cloneMetric),
      trendValues: [...alert.trendValues],
      isDemo: true,
    },
    periodValue,
  );
}
