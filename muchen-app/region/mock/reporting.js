const reportingTasks = Object.freeze([
  Object.freeze({
    id: 'task-2026-06-statistics',
    title: '2026 年 6 月宏观经济指标填报',
    department: '兰州市统计局',
    status: 'pending',
    deadline: '2026-07-25 18:00',
  }),
  Object.freeze({
    id: 'task-2026-06-development',
    title: '2026 年 6 月重点项目投资填报',
    department: '兰州市发展和改革委员会',
    status: 'review',
    deadline: '2026-07-24 18:00',
  }),
]);

export const createReportingFixture = () => ({
  tasks: reportingTasks.map((task) => ({ ...task })),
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
