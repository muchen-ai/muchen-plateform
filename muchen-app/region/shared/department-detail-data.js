const toText = (value, fallback = '') => {
  const text = String(value ?? '').trim();
  return text || fallback;
};

const parseRate = (value) => {
  const numeric = Number.parseFloat(String(value ?? '').replace('%', ''));
  if (!Number.isFinite(numeric)) return 0;
  return Math.min(100, Math.max(0, numeric));
};

const formatPeriod = (periodValue) => {
  const [year, month] = String(periodValue || '').split('-');
  return year && month ? `${year}年${Number(month)}月` : '—';
};

export const mergeDepartmentDetailIntoFixture = (fixture, payload = {}, periodValue = '') => {
  const name = toText(payload.name, fixture?.header?.title || '未命名部门');
  const indicatorCount = Number(payload.indicatorCount) || 0;
  const taskCount = Number(payload.taskCount) || 0;
  const submittedTaskCount = Number(payload.submittedTaskCount) || 0;
  const completionRate = parseRate(payload.completionRate);
  return {
    ...fixture,
    header: {
      ...fixture.header,
      title: name,
      timeliness: `及时率${completionRate}%`,
    },
    profile: {
      ...fixture.profile,
      name,
      responsibilityCount: indicatorCount,
      updatedAt: formatPeriod(periodValue),
    },
    summary: [
      { label: '按期更新', value: submittedTaskCount, note: `${completionRate}%`, tone: 'primary' },
      {
        label: '待核验',
        value: Math.max(taskCount - submittedTaskCount, 0),
        note: '当前期待补齐',
        tone: 'warning',
      },
      {
        label: '数据质量',
        value: completionRate,
        note: completionRate >= 95 ? '优秀' : '待提升',
        tone: completionRate >= 95 ? 'positive' : 'warning',
      },
    ],
    categories: [],
    updates: [],
    contact: { name: '—', deadline: '—' },
  };
};
