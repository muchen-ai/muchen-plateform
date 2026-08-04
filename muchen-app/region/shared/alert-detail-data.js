const toText = (value, fallback = '') => {
  const text = String(value ?? '').trim();
  return text || fallback;
};

const LEVEL_LABELS = Object.freeze({
  urgent: '紧急',
  emergency: '紧急',
  high: '较高',
  watch: '关注',
  attention: '关注',
  normal: '关注',
});

const formatPeriodLabel = (value, fallback = '当前期') => {
  const match = /^(\d{4})-(\d{1,2})$/.exec(toText(value));
  return match ? `${match[1]}年${Number(match[2])}月` : fallback;
};

const levelLabel = (value) => LEVEL_LABELS[toText(value, 'watch').toLowerCase()] || '关注';

export const mergeAlertDetailIntoFixture = (fallback, payload = {}) => {
  const description = toText(payload.description);
  const periodValue = toText(payload.periodValue, fallback?.periodValue || '');
  return {
    ...fallback,
    id: payload.id ?? fallback?.id ?? '',
    indicatorName: toText(payload.title, '风险预警'),
    periodValue,
    periodLabel: formatPeriodLabel(periodValue, fallback?.periodLabel),
    currentValue: '—',
    currentUnit: '',
    changeSummary: description || '暂无可核验风险依据',
    targetValue: '—',
    targetMeta: '暂无阈值数据',
    historyPercentile: '—',
    historyMeta: '暂无历史分位',
    impactLevel: levelLabel(payload.level),
    impactMeta: '当前期风险预警',
    confidence: '—',
    responsibleDepartment: toText(payload.source, '责任部门待确认'),
    trend: {
      ...(fallback?.trend || {}),
      scope: '当前接口未提供趋势序列',
      yTicks: [],
      months: [],
      values: [],
    },
    causes: description ? [{ label: '预警依据', text: description }] : [],
    actions: [],
  };
};
