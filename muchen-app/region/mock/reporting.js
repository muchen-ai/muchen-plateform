const reportingTasks = Object.freeze([
  Object.freeze({
    id: 'task-2026-06-statistics',
    title: '工业投资完成额',
    department: '兰州市统计局',
    status: 'pending',
    severity: '紧急',
    period: '2026年上半年',
    deadline: '截止 今日 18:00',
  }),
  Object.freeze({
    id: 'task-2026-06-budget',
    title: '一般公共预算收入',
    department: '兰州市财政局',
    status: 'pending',
    severity: '待填',
    period: '2026年6月',
    deadline: '截止 07-29 18:00',
  }),
  Object.freeze({
    id: 'task-2026-06-major-project',
    title: '省列重大项目完成投资',
    department: '兰州市发展和改革委员会',
    status: 'pending',
    severity: '待填',
    period: '2026年6月',
    deadline: '截止 07-31 18:00',
  }),
  Object.freeze({
    id: 'task-2026-06-industry-growth',
    title: '规上工业增加值增速',
    status: 'review',
    reviewStatus: '部门审核中',
    period: '2026年6月',
    submittedAt: '07-26 16:20',
  }),
  Object.freeze({
    id: 'task-2026-06-market-entities',
    title: '市场主体新增数量',
    status: 'review',
    reviewStatus: '预计今日完成',
    period: '2026年6月',
    submittedAt: '07-25 10:12',
  }),
]);

export const createReportingFixture = () => ({
  tasks: reportingTasks.map((task) => ({ ...task })),
  counts: { pending: 3, review: 2, completed: 12 },
  drafts: {},
  reminder: null,
});

export const createEmptyDraft = () => ({
  taskId: 'task-2026-06-statistics',
  fields: {
    gdp: { label: '地区生产总值', value: '', source: 'manual' },
    industry: { label: '规模以上工业增加值', value: '', source: 'manual' },
  },
});

const emptyReportingFields = Object.freeze([
  Object.freeze({
    key: 'currentValue',
    label: '本期数值',
    type: 'number',
    required: true,
    placeholder: '请输入数值',
    suffix: '万元',
    value: '',
  }),
  Object.freeze({
    key: 'yearOnYear',
    label: '同比增速',
    type: 'number',
    required: false,
    placeholder: '请输入同比增速',
    suffix: '%',
    value: '',
  }),
  Object.freeze({
    key: 'period',
    label: '统计周期',
    type: 'picker',
    required: true,
    placeholder: '请选择统计周期',
    value: '',
  }),
  Object.freeze({
    key: 'source',
    label: '数据来源',
    type: 'picker',
    required: true,
    placeholder: '请选择数据来源',
    value: '',
  }),
]);

const emptyReportingTask = Object.freeze({
  title: '工业投资完成额',
  status: '待填报',
  department: '市工业和信息化局',
  deadline: '2026-07-27 18:00',
});

const emptyReportingPeriods = Object.freeze(['2026年6月', '2026年5月']);
const emptyReportingSources = Object.freeze(['部门统计报表', '业务系统']);

export const createEmptyReportingFormFixture = () =>
  Object.freeze({
    task: Object.freeze({ ...emptyReportingTask }),
    fields: Object.freeze(
      emptyReportingFields.map((field) => Object.freeze({ ...field })),
    ),
    periods: Object.freeze([...emptyReportingPeriods]),
    sources: Object.freeze([...emptyReportingSources]),
    note: '',
  });

const completedReportingTask = Object.freeze({
  title: '工业投资完成额',
  status: '校验通过',
  period: '2026年上半年',
  department: '市工业和信息化局',
  deadline: '2026-07-27 18:00',
});

const completedReportingFields = Object.freeze([
  Object.freeze({ ...emptyReportingFields[0], value: '85640' }),
  Object.freeze({ ...emptyReportingFields[1], value: '8.4' }),
  Object.freeze({ ...emptyReportingFields[2], value: '2026年上半年' }),
  Object.freeze({ ...emptyReportingFields[3], value: '工业投资统计月报' }),
]);

const completedReportingPeriods = Object.freeze(['2026年上半年', '2026年6月']);
const completedReportingSources = Object.freeze(['工业投资统计月报', '部门统计报表']);

export const createCompletedReportingFormFixture = () =>
  Object.freeze({
    task: Object.freeze({ ...completedReportingTask }),
    fields: Object.freeze(
      completedReportingFields.map((field) => Object.freeze({ ...field })),
    ),
    periods: Object.freeze([...completedReportingPeriods]),
    sources: Object.freeze([...completedReportingSources]),
    note: '已完成内部核验，数据与统计月报一致。',
    validationMessage: '格式校验通过：数值、周期、来源均已填写',
  });

const ocrBackfilledAttachment = Object.freeze({
  name: '工业投资统计月报.jpg',
  meta: '1.8MB · OCR原始图片',
});

export const createOcrBackfilledReportingFormFixture = () =>
  Object.freeze({
    task: Object.freeze({ ...completedReportingTask }),
    fields: Object.freeze(
      completedReportingFields.map((field) => Object.freeze({ ...field })),
    ),
    periods: Object.freeze([...completedReportingPeriods]),
    sources: Object.freeze([...completedReportingSources]),
    recognitionMessage: '以下内容由OCR识别回填，请核对后提交',
    note: '根据2026年上半年工业投资统计月报识别回填。',
    attachment: Object.freeze({ ...ocrBackfilledAttachment }),
    validationMessage: '格式校验通过：数值、周期、来源均已填写',
  });

export const readPrototypeScene = (options) =>
  options !== null &&
  typeof options === 'object' &&
  Object.hasOwn(options, 'prototypeScene') &&
  typeof options.prototypeScene === 'string'
    ? options.prototypeScene
    : 'empty';

const requiredReportingFormKeys = Object.freeze(['currentValue', 'period', 'source']);

const reportingValidationMessages = Object.freeze({
  currentValue: '请输入本期数值',
  period: '请选择统计周期',
  source: '请选择数据来源',
});

export const getReportingValidationErrors = (values) =>
  requiredReportingFormKeys.reduce(
    (errors, key) =>
      String(values?.[key] ?? '').trim().length > 0
        ? errors
        : { ...errors, [key]: reportingValidationMessages[key] },
    {},
  );

export const getReportingSubmissionFeedback = (values) => {
  const isComplete = Object.keys(getReportingValidationErrors(values)).length === 0;

  return isComplete ? '演示环境暂未接入正式提交' : '请先完成必填项';
};

export const submitReport = (fixture, taskId) => ({
  ...fixture,
  tasks: fixture.tasks.map((task) =>
    task.id === taskId ? { ...task, status: 'submitted', submittedAt: '2026-07-22 09:36' } : task,
  ),
});

export const saveReportDraft = (fixture, draft) => ({
  ...fixture,
  drafts: {
    ...fixture.drafts,
    [draft.taskId]: {
      ...draft,
      fields: Object.fromEntries(
        Object.entries(draft.fields).map(([key, field]) => [key, { ...field }]),
      ),
    },
  },
});

export const createOcrFixture = () => ({
  image: '/static/regional/ocr-demo-report.png',
  fields: {
    gdp: { label: '地区生产总值', value: '1298.5', confidence: 0.93 },
    industry: { label: '规模以上工业增加值', value: '83.2', confidence: 0.96 },
  },
});

export const correctOcrResult = (fixture, fieldKey, value) => ({
  ...fixture,
  fields: {
    ...fixture.fields,
    [fieldKey]: {
      ...fixture.fields[fieldKey],
      value,
      corrected: true,
    },
  },
});

export const applyOcrToDraft = (draft, ocrResult) => ({
  ...draft,
  fields: Object.fromEntries(
    Object.entries(draft.fields).map(([key, field]) => [
      key,
      ocrResult.fields[key]
        ? { ...field, value: ocrResult.fields[key].value, source: 'ocr' }
        : { ...field },
    ]),
  ),
});
