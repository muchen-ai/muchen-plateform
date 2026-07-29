const submittedReportingTasks = Object.freeze([
  Object.freeze({
    id: 'task-2026-06-statistics',
    title: '工业投资完成额',
    department: '兰州市统计局',
    status: 'review',
    reviewStatus: '部门审核中',
    period: '2026年上半年',
    submittedAt: '07-27 11:08',
    detailScene: 'empty',
  }),
  Object.freeze({
    id: 'task-2026-06-industry-growth',
    title: '规上工业增加值增速',
    status: 'review',
    reviewStatus: '部门审核中',
    period: '2026年6月',
    submittedAt: '07-26 16:20',
    detailScene: 'empty',
  }),
  Object.freeze({
    id: 'task-2026-06-market-entities',
    title: '市场主体新增数量',
    status: 'review',
    reviewStatus: '预计今日完成',
    period: '2026年6月',
    submittedAt: '07-25 10:12',
    detailScene: 'empty',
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
]);

const completedReportingTasks = Object.freeze(
  Array.from({ length: 12 }, (_, index) =>
    Object.freeze({
      id: `task-2026-05-completed-${index + 1}`,
      title: `2026年5月已完成填报任务${index + 1}`,
      status: 'completed',
      severity: '已完成',
      period: '2026年5月',
      deadline: '已归集入库',
    }),
  ),
);

export const createSubmittedTaskListFixture = () => {
  const tasks = Object.freeze(
    [...submittedReportingTasks, ...completedReportingTasks].map((task) =>
      Object.freeze({ ...task }),
    ),
  );
  const counts = Object.freeze({ pending: 2, review: 3, completed: 12 });

  return Object.freeze({ tasks, counts });
};
