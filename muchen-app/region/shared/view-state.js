export function resolveDataState(overview) {
  if (overview?.status === 'unavailable') {
    return { kind: 'empty', title: '当前期暂无数据', action: '重新加载' };
  }
  if (overview?.status === 'stale') {
    return { kind: 'stale', title: '当前期数据待更新', action: '查看最近数据' };
  }
  return { kind: 'ready', title: '', action: '' };
}

export function createAssistantNotice() {
  return {
    title: '问数能力准备中',
    description: '当前版本暂未接入智能问数服务。',
    action: '我知道了',
  };
}

export function createOverviewHighlights(overview = {}) {
  const indicators = Array.isArray(overview.headlineIndicators)
    ? overview.headlineIndicators.slice(0, 4)
    : [];
  const alerts = Array.isArray(overview.alerts) ? overview.alerts.slice(0, 2) : [];
  const topics = Array.isArray(overview.topics) ? overview.topics.slice(0, 4) : [];
  const insight =
    typeof overview.insight?.summary === 'string' && overview.insight.summary.trim()
      ? overview.insight.summary.trim()
      : '当前期暂无可用于研判的汇总数据。';

  return { indicators, alerts, topics, insight };
}

export function unwrapMobileResponse(response) {
  if (response && (response.code === 0 || response.code === 200)) {
    return response.data;
  }
  throw new Error(response?.msg || '数据加载失败');
}

export function isAuthorizationError(error) {
  const status = Number(error?.code ?? error?.statusCode);
  return status === 401 || status === 403;
}

function hasIndicatorValue(record) {
  return (
    record?.value !== null && record?.value !== undefined && String(record.value).trim() !== ''
  );
}

export function filterIndicatorRecords(records = [], { status = 'all', keyword = '' } = {}) {
  const normalizedKeyword = String(keyword).trim().toLocaleLowerCase();
  return records.filter((record) => {
    const hasValue = hasIndicatorValue(record);
    const matchesStatus =
      status === 'all' ||
      (status === 'available' && hasValue) ||
      (status === 'missing' && !hasValue);
    const searchable = [record?.name, record?.code, record?.departmentName]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase();
    return matchesStatus && (!normalizedKeyword || searchable.includes(normalizedKeyword));
  });
}

export function clampPercentage(value) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 0;
  return Math.min(100, Math.max(0, numericValue));
}

export function normalizeRoleNames(roles = []) {
  return roles
    .map((role) => {
      if (typeof role === 'string') return role;
      return role?.roleName || role?.roleCode || role?.code || '';
    })
    .filter(Boolean);
}
