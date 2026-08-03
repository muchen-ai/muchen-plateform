const toText = (value, fallback = '') => {
  if (value === null || value === undefined) return fallback;
  const text = String(value).trim();
  return text || fallback;
};

const LEVELS = Object.freeze({
  urgent: { level: 'urgent', label: '紧急' },
  emergency: { level: 'urgent', label: '紧急' },
  high: { level: 'high', label: '较高' },
  watch: { level: 'watch', label: '关注' },
  attention: { level: 'watch', label: '关注' },
  normal: { level: 'watch', label: '关注' },
});

const normalizeLevel = (value) => {
  const key = toText(value, 'watch').toLowerCase();
  return LEVELS[key] || LEVELS.watch;
};

export const normalizeAlertPage = (payload = {}) => {
  const rows = Array.isArray(payload.list) ? payload.list : [];
  return rows.map((row, index) => {
    const level = normalizeLevel(row?.level);
    return {
      id: toText(row?.id, toText(row?.title, `alert-${index + 1}`)),
      level: level.level,
      label: level.label,
      visualLevel: level.level,
      status: '待处置',
      title: toText(row?.title, '未命名风险'),
      value: '—',
      delta: toText(row?.description, '暂无风险依据'),
      department: toText(row?.source, '数据来源待确认'),
      time: '—',
      action: '查看并处置',
    };
  });
};

const countTabs = (tabs, alerts) =>
  (Array.isArray(tabs) ? tabs : []).map((tab) => ({
    ...tab,
    count:
      tab.level === 'all'
        ? alerts.length
        : alerts.filter((alert) => alert.level === tab.level).length,
  }));

export const mergeAlertPageIntoFixture = (fixture, payload = {}) => {
  const alerts = normalizeAlertPage(payload);
  return {
    ...fixture,
    summary: {
      ...(fixture?.summary || {}),
      pending: alerts.length,
      todayAdded: 0,
      disposedThisMonth: 0,
    },
    analysis:
      alerts.length > 0
        ? `当前期已接入 ${alerts.length} 条可核验风险预警。`
        : '当前期暂无可核验风险预警。',
    tabs: countTabs(fixture?.tabs, alerts),
    alerts,
  };
};
