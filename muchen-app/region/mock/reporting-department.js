const housingDepartmentTemplate = Object.freeze({
  department: Object.freeze({
    id: 'housing',
    name: '市住房城乡建设局',
    owner: '李老师',
    phone: '138****2026',
  }),
  summary: Object.freeze({
    total: 13,
    reported: 8,
    pending: 3,
    overdue: 2,
  }),
  tasks: Object.freeze([
    Object.freeze({
      id: 'housing-sales-area',
      title: '商品房销售面积',
      period: '2026年6月',
      status: 'pending',
      statusLabel: '待填报',
      deadlineLabel: '07-28 18:00',
    }),
    Object.freeze({
      id: 'construction-output',
      title: '建筑业总产值',
      period: '2026年二季度',
      status: 'pending',
      statusLabel: '待填报',
      deadlineLabel: '07-29 18:00',
    }),
    Object.freeze({
      id: 'urban-renewal-investment',
      title: '城市更新项目投资额',
      period: '2026年6月',
      status: 'overdue',
      statusLabel: '逾期',
      deadlineLabel: '已逾期2天',
    }),
    Object.freeze({
      id: 'affordable-housing-starts',
      title: '保障性住房开工套数',
      period: '2026年上半年',
      status: 'overdue',
      statusLabel: '逾期',
      deadlineLabel: '已逾期1天',
    }),
  ]),
});

const DEPARTMENT_DEFINITIONS = Object.freeze({
  housing: housingDepartmentTemplate,
});

const cloneTask = (task) => Object.freeze({ ...task });

export const createReportingDepartmentFixture = (options = {}) => {
  const query = options && typeof options === 'object' ? options : {};
  const departmentId =
    Object.hasOwn(query, 'departmentId') && typeof query.departmentId === 'string'
      ? query.departmentId
      : '';
  const prototypeScene =
    Object.hasOwn(query, 'prototypeScene') && typeof query.prototypeScene === 'string'
      ? query.prototypeScene
      : '';
  const definition = Object.hasOwn(DEPARTMENT_DEFINITIONS, departmentId)
    ? DEPARTMENT_DEFINITIONS[departmentId]
    : DEPARTMENT_DEFINITIONS.housing;
  const initialFilter = prototypeScene === 'overdue' ? 'overdue' : 'all';

  return Object.freeze({
    department: Object.freeze({ ...definition.department }),
    summary: Object.freeze({ ...definition.summary }),
    initialFilter,
    tasks: Object.freeze(definition.tasks.map(cloneTask)),
  });
};
