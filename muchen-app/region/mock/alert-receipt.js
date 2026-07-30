const receiptTemplate = Object.freeze({
  alerts: Object.freeze([
    Object.freeze({
      id: 'fixed-asset-investment-growth',
      name: '固定资产投资增长率',
    }),
    Object.freeze({
      id: 'risk-industrial-added-value',
      name: '规上工业增加值增速',
    }),
  ]),
  departments: Object.freeze([
    Object.freeze({
      id: 'development',
      name: '市发展改革委',
    }),
    Object.freeze({
      id: 'industry',
      name: '市工信局',
    }),
  ]),
  statuses: Object.freeze([
    Object.freeze({
      id: 'processing',
      name: '处理中',
    }),
    Object.freeze({
      id: 'done',
      name: '已回执',
    }),
  ]),
  alertId: 'fixed-asset-investment-growth',
  departmentId: 'development',
  status: 'processing',
  feedbackDeadline: '3个工作日',
  sentAt: '2026-07-27 10:42',
});

const MAX_ROUTE_VALUE_LENGTH = 2048;

const getOwnString = (query, key) => {
  if (!Object.hasOwn(query, key)) return '';

  const value = query[key];
  return typeof value === 'string' && value.length <= MAX_ROUTE_VALUE_LENGTH ? value : '';
};

const getKnownItem = (items, id, fallbackId) =>
  items.find((item) => item.id === id) || items.find((item) => item.id === fallbackId);

const normalizeSentAt = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(value);
  if (!match) return '';

  const [, rawYear, rawMonth, rawDay, rawHour, rawMinute] = match;
  const [year, month, day, hour, minute] = [rawYear, rawMonth, rawDay, rawHour, rawMinute].map(
    Number,
  );
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const isValid =
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth[month - 1] &&
    hour <= 23 &&
    minute <= 59;

  return isValid ? value : '';
};

const cloneFrozenRows = (rows) => Object.freeze(rows.map((row) => Object.freeze({ ...row })));

export const createAlertReceiptFixture = (options = {}) => {
  const query = options && typeof options === 'object' ? options : {};
  const alert = getKnownItem(
    receiptTemplate.alerts,
    getOwnString(query, 'alertId'),
    receiptTemplate.alertId,
  );
  const department = getKnownItem(
    receiptTemplate.departments,
    getOwnString(query, 'departmentId'),
    receiptTemplate.departmentId,
  );
  const status = getKnownItem(
    receiptTemplate.statuses,
    getOwnString(query, 'status'),
    receiptTemplate.status,
  );
  const sentAt = normalizeSentAt(getOwnString(query, 'sentAt')) || receiptTemplate.sentAt;

  return Object.freeze({
    title: '已发起处置',
    subtitle: `预警已转交${department.name}跟踪处理`,
    rows: cloneFrozenRows([
      { label: '预警指标', value: alert.name },
      { label: '责任部门', value: department.name },
      { label: '反馈时限', value: receiptTemplate.feedbackDeadline },
      { label: '当前状态', value: status.name },
    ]),
    alertId: alert.id,
    departmentId: department.id,
    status: status.id,
    sentAt,
  });
};
