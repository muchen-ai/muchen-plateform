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
