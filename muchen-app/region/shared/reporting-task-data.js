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

const formatPeriod = (value, fallback = '') => {
  const text = toText(value, fallback);
  const match = text.match(/^(\d{4})-(\d{1,2})$/);
  return match ? `${match[1]}年${Number(match[2])}月` : text || '—';
};

const taskStatus = (status) => {
  if ([10, 20, 50].includes(Number(status))) return 'pending';
  if ([30, 40].includes(Number(status))) return 'review';
  return 'completed';
};

const reviewStatus = (status) => ({ 30: '已提交', 40: '审核中' })[Number(status)] || '已退回';

const extractTasks = (payload) => {
  if (Array.isArray(payload)) return payload;
  return [payload?.list, payload?.records, payload?.data?.list].find(Array.isArray) || [];
};

export const mergeReportingTaskPage = (payload = {}, periodValue = '') => {
  const tasks = extractTasks(payload)
    .filter((task) => task && task.id !== undefined)
    .map((task) => {
      const status = taskStatus(task.status);
      return {
        id: task.id,
        title: toText(task.description, `指标填报任务 #${task.id}`),
        department: task.deptId ? `责任部门 #${task.deptId}` : '责任部门待确认',
        status,
        severity: Number(task.status) === 50 ? '已退回' : '待填',
        reviewStatus: status === 'review' ? reviewStatus(task.status) : undefined,
        period: formatPeriod(task.periodValue, periodValue),
        deadline: task.deadline ? `截止 ${formatDateTime(task.deadline)}` : '截止时间待确认',
        submittedAt: formatDateTime(task.submittedAt),
        rawStatus: task.status,
      };
    });

  return {
    tasks,
    counts: {
      pending: tasks.filter((task) => task.status === 'pending').length,
      review: tasks.filter((task) => task.status === 'review').length,
      completed: tasks.filter((task) => task.status === 'completed').length,
    },
  };
};
