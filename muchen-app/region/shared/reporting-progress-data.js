const toNumber = (value, fallback = 0) => {
  const parsed = Number.parseFloat(String(value ?? '').replace('%', ''));
  return Number.isFinite(parsed) ? parsed : fallback;
};

const clamp = (value) => Math.max(0, Math.min(100, value));

const toCount = (value) => Math.max(0, Math.round(toNumber(value)));

const formatPeriod = (value, fallback = '') => {
  const text = String(value || fallback).trim();
  const match = text.match(/^(\d{4})-(\d{1,2})$/);
  return match ? `${match[1]}年${Number(match[2])}月重点指标上报` : '当前期重点指标上报';
};

const normalizeDepartment = (department = {}) => {
  const total = toCount(department.taskCount);
  const reported = Math.min(total, toCount(department.submittedTaskCount));
  const pending = Math.max(0, total - reported);
  const completion = Math.round(
    clamp(toNumber(department.completionRate, total ? (reported / total) * 100 : 0)),
  );

  return {
    id: department.id,
    name: String(department.name || '未命名部门'),
    reported,
    total,
    completion,
    status: pending === 0 ? '正常' : `待填${pending}`,
    pending,
    overdue: 0,
  };
};

export const createEmptyReportingProgressFixture = (periodValue = '') => ({
  period: formatPeriod(periodValue),
  summary: {
    completion: 0,
    reported: 0,
    pending: 0,
    overdue: 0,
    remaining: '暂无截止时间',
  },
  departments: [],
});

export const mergeReportingProgressOverview = (payload = {}, fallbackPeriod = '') => {
  const taskCount = toCount(payload.taskCount);
  const reported = Math.min(taskCount, toCount(payload.submittedTaskCount));
  const departments = Array.isArray(payload.departments)
    ? payload.departments.filter(Boolean).map(normalizeDepartment)
    : [];
  const pending = Math.max(0, taskCount - reported);
  const completion = Math.round(
    clamp(toNumber(payload.completionRate, taskCount ? (reported / taskCount) * 100 : 0)),
  );

  return {
    period: formatPeriod(payload.periodValue, fallbackPeriod),
    summary: {
      completion,
      reported,
      pending,
      overdue: 0,
      remaining: '暂无截止时间',
    },
    departments,
  };
};
