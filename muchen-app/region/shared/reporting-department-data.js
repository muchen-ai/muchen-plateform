const text = (value, fallback = '') => {
  const normalized = String(value ?? '').trim();
  return normalized || fallback;
};

const toNumber = (value, fallback = 0) => {
  const normalized = Number(value);
  return Number.isFinite(normalized) ? normalized : fallback;
};

const isOverdue = (task) => {
  const status = Number(task?.status);
  if ([30, 40, 100].includes(status)) return false;
  const deadline = Date.parse(String(task?.deadline ?? '').replace(' ', 'T'));
  return Number.isFinite(deadline) && deadline < Date.now();
};

const normalizeTask = (task) => {
  const status = isOverdue(task)
    ? 'overdue'
    : [30, 40, 100].includes(Number(task?.status))
    ? 'reported'
    : 'pending';
  return {
    ...task,
    id: task?.id,
    status,
    statusLabel: status === 'overdue' ? '逾期' : status === 'reported' ? '已填报' : '待填报',
    deadlineLabel: task?.deadline
      ? status === 'overdue'
        ? '已逾期'
        : `截止 ${String(task.deadline).replace('T', ' ').slice(0, 16)}`
      : '截止时间待确认',
    period: text(task?.periodValue, '—'),
    title: text(task?.description, `指标填报任务 #${task?.id ?? '—'}`),
  };
};

const extractTasks = (payload) => {
  if (Array.isArray(payload)) return payload;
  return [payload?.list, payload?.records, payload?.data?.list].find(Array.isArray) || [];
};

export const mergeReportingDepartmentIntoFixture = (fallback, department, rawTasks = []) => {
  const safeDepartment = department && typeof department === 'object' ? department : null;
  const departmentId = safeDepartment?.id ?? '';
  const scopedTasks = extractTasks(rawTasks).filter(
    (task) => String(task?.deptId ?? '') === String(departmentId),
  );
  const tasks = scopedTasks.map(normalizeTask);
  const total = Math.max(0, Math.round(toNumber(safeDepartment?.taskCount)));
  const reported = Math.min(
    total,
    Math.max(0, Math.round(toNumber(safeDepartment?.submittedTaskCount))),
  );
  const overdue = tasks.filter((task) => task.status === 'overdue').length;

  return {
    department: {
      id: departmentId,
      name: text(safeDepartment?.name, '—'),
      owner: '—',
      phone: '—',
    },
    summary: {
      total,
      reported,
      pending: Math.max(total - reported, 0),
      overdue,
    },
    initialFilter: fallback?.initialFilter || 'all',
    tasks,
  };
};
