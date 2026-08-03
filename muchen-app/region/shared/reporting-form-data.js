const toText = (value, fallback = '') => {
  const text = String(value ?? '').trim();
  return text || fallback;
};

const formatDateTime = (value) => {
  const text = toText(value);
  if (!text) return '';
  const match = text.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/);
  return match ? `${match[1]} ${match[2]}` : text;
};

const formatFileSize = (value) => {
  const size = Number(value);
  if (!Number.isFinite(size) || size < 0) return '';
  if (size < 1024) return `${size}B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)}KB`;
  return `${(size / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')}MB`;
};

export const normalizeReportingAttachments = (attachments = []) =>
  (Array.isArray(attachments) ? attachments : []).map((attachment, index) => {
    const size = Number(attachment?.fileSize);
    const uploadedAt = formatDateTime(attachment?.uploadedAt);
    const meta = [formatFileSize(size), toText(attachment?.fileType), uploadedAt]
      .filter(Boolean)
      .join(' · ');
    return {
      id: toText(attachment?.id, `attachment-${index + 1}`),
      name: toText(attachment?.fileName, '未命名附件'),
      meta,
      size: Number.isFinite(size) && size >= 0 ? size : 0,
      type: toText(attachment?.fileType),
      uploadedBy: toText(attachment?.uploadedBy),
      uploadedAt,
    };
  });

const formatPeriod = (value, fallback = '') => {
  const text = toText(value, fallback);
  const match = text.match(/^(\d{4})-(\d{1,2})$/);
  return match ? `${match[1]}年${Number(match[2])}月` : text || '当前期';
};

const statusLabels = Object.freeze({
  10: '待填报',
  20: '草稿',
  30: '已提交',
  40: '审核中',
  50: '已退回',
  60: '已完成',
  70: '已撤销',
});

const numericTypes = new Set(['DECIMAL', 'INTEGER', 'NUMBER', 'NUMERIC', 'FLOAT', 'DOUBLE']);

const normalizeFieldType = (value) => {
  const type = toText(value).toUpperCase();
  return numericTypes.has(type) ? 'number' : 'text';
};

const fieldKey = (field, index) => {
  if (index === 0) return 'currentValue';
  if (index === 1) return 'yearOnYear';
  return `field-${toText(field?.id, index + 1)}`;
};

const readReport = (reports, fieldId) => {
  const report = (Array.isArray(reports) ? reports : []).find(
    (item) => String(item?.taskFieldId ?? '') === String(fieldId ?? ''),
  );
  return report || {};
};

const makeField = (field, index, reports) => {
  const key = fieldKey(field, index);
  const type = normalizeFieldType(field?.dataType);
  const label = toText(field?.indicatorName, `填报字段${index + 1}`);
  const suffix = toText(field?.unit);
  const report = readReport(reports, field?.id);
  return {
    key,
    taskFieldId: field?.id ?? null,
    label,
    type,
    required: field?.required === true,
    placeholder: type === 'number' ? '请输入数值' : '请输入内容',
    suffix,
    value: toText(report.value),
  };
};

const makeSyntheticField = (key, label, value, placeholder) => ({
  key,
  taskFieldId: null,
  label,
  type: 'picker',
  required: true,
  placeholder,
  suffix: '',
  value,
});

export const buildReportingDraftPayloads = (taskId, fixture, values = {}) =>
  (Array.isArray(fixture?.fields) ? fixture.fields : [])
    .filter((field) => /^\d+$/.test(String(field?.taskFieldId ?? '').trim()))
    .map((field) => ({
      taskId: Number(taskId),
      taskFieldId: Number(field.taskFieldId),
      value: String(values[field.key] ?? ''),
      note: String(values.note ?? ''),
    }));

export const mergeReportingFormIntoFixture = (fixture, payload = {}, periodValue = '') => {
  const task = payload?.task || {};
  const sourceFields = Array.isArray(payload?.fields) ? payload.fields : [];
  const fields = sourceFields.map((field, index) => makeField(field, index, payload?.reports));
  const period = formatPeriod(task.periodValue, periodValue);
  const sources = Array.from(
    new Set(sourceFields.map((field) => toText(field?.dataSource)).filter(Boolean)),
  );
  const currentValueField = fields.find((field) => field.key === 'currentValue');
  const yearOnYearField = fields.find((field) => field.key === 'yearOnYear');
  const note =
    (Array.isArray(payload?.reports) ? payload.reports : [])
      .map((report) => toText(report?.note))
      .find(Boolean) || '';

  if (!currentValueField) {
    fields.unshift({
      key: 'currentValue',
      taskFieldId: null,
      label: '本期数值',
      type: 'number',
      required: true,
      placeholder: '请输入数值',
      suffix: '',
      value: '',
    });
  }
  if (!yearOnYearField && fields.length < 2) {
    fields.push({
      key: 'yearOnYear',
      taskFieldId: null,
      label: '同比增速',
      type: 'number',
      required: false,
      placeholder: '请输入同比增速',
      suffix: '%',
      value: '',
    });
  }
  if (!fields.some((field) => field.key === 'period')) {
    fields.push(makeSyntheticField('period', '统计周期', period, '请选择统计周期'));
  }
  if (!fields.some((field) => field.key === 'source')) {
    fields.push(makeSyntheticField('source', '数据来源', sources[0] || '', '请选择数据来源'));
  }

  return {
    ...fixture,
    task: {
      ...fixture.task,
      title: toText(task.description, toText(sourceFields[0]?.indicatorName, fixture.task.title)),
      status: statusLabels[Number(task.status)] || fixture.task.status,
      department: task.deptId ? `责任部门 #${task.deptId}` : fixture.task.department,
      period,
      deadline: formatDateTime(task.deadline) || fixture.task.deadline,
    },
    fields,
    periods: [period].filter(Boolean),
    sources,
    note,
    attachments: normalizeReportingAttachments(payload?.attachments),
  };
};
