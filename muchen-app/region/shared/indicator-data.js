const toText = (value, fallback = '') => {
  const text = String(value ?? '').trim();
  return text || fallback;
};

const parsePercentage = (value) => {
  const numericValue = Number.parseFloat(String(value ?? '').replace('%', ''));
  if (!Number.isFinite(numericValue)) return 0;
  return Math.min(100, Math.max(0, numericValue));
};

export const isLiveRegionDataMode = (mode) => mode === 'api';

export const normalizeIndicatorPage = (payload = {}) => {
  const rows = Array.isArray(payload.list) ? payload.list : [];
  const total = Number.isFinite(Number(payload.total)) ? Number(payload.total) : rows.length;
  return {
    total,
    list: rows.map((row) => {
      const code = toText(row?.code, `IND-${row?.id ?? 'UNKNOWN'}`);
      const name = toText(row?.name, '未命名指标');
      const department = toText(row?.deptName, '责任部门待确认');
      const unit = toText(row?.unit, '—');
      return {
        id: toText(row?.id, code),
        title: name,
        meta: `${department} · ${code}`,
        update: `单位：${unit}`,
        icon: 'bars',
        color: '#2c63ea',
        destination: {
          path: '/pages/region/indicator-detail',
          prototypeScene: 'regional-gdp',
          code,
        },
      };
    }),
  };
};

export const normalizeDepartmentList = (payload = []) => {
  const rows = Array.isArray(payload) ? payload : [];
  return rows.map((row) => {
    const id = toText(row?.id, row?.name || 'department');
    const name = toText(row?.name, '未命名部门');
    const indicatorCount = Number(row?.indicatorCount) || 0;
    const taskCount = Number(row?.taskCount) || 0;
    const submittedTaskCount = Number(row?.submittedTaskCount) || 0;
    return {
      id,
      name,
      description: `${indicatorCount}项指标 · ${taskCount}项任务`,
      count: indicatorCount,
      completionRate: parsePercentage(row?.completionRate),
      submitted: submittedTaskCount,
      total: taskCount,
      icon: 'building',
      color: '#2568e9',
      destination:
        name === '市统计局'
          ? {
              path: '/pages/region/department-detail',
              prototypeScene: 'statistics-bureau',
            }
          : null,
    };
  });
};

export const mergeIndicatorPageIntoFixture = (fixture, payload) => {
  const normalized = normalizeIndicatorPage(payload);
  if (fixture.scene !== 'search-results') return fixture;
  return {
    ...fixture,
    searchSummary: {
      ...fixture.searchSummary,
      count: normalized.total,
      unitLabel: normalized.total === 1 ? '个指标' : '个指标',
    },
    results: normalized.list,
  };
};

export const mergeDepartmentsIntoFixture = (fixture, payload) => {
  const departments = normalizeDepartmentList(payload);
  if (fixture.scene !== 'department' || departments.length === 0) return fixture;
  const total = departments.length;
  return {
    ...fixture,
    section: {
      ...fixture.section,
      totalLabel: `共${total}个部门`,
    },
    departments,
    footer: '',
  };
};
