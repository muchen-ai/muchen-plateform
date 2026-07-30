const deepFreeze = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
};

export const createReportingDeadlineAnnouncementFixture = () =>
  deepFreeze({
    category: '填报通知',
    title: '关于做好2026年7月重点指标填报工作的通知',
    source: '市大数据中心',
    publishedAt: '2026-07-27 09:00',
    deadline: '2026-07-31\n18:00',
    scope: '23个责任部门',
    taskCount: '40项重点指标',
    stats: [
      {
        key: 'deadline',
        icon: 'calendar',
        label: '截止时间',
        value: '2026-07-31\n18:00',
      },
      {
        key: 'scope',
        icon: 'shop',
        label: '填报范围',
        value: '23个责任部门',
      },
      {
        key: 'tasks',
        icon: 'list',
        label: '本期任务',
        value: '40项重点指标',
      },
    ],
    introduction:
      '各责任部门：为做好2026年7月全市重点指标数据归集工作，现就有关事项通知如下。',
    sections: [
      {
        title: '一、填报要求',
        content:
          '请按照责任清单和指标口径，及时完成本部门负责指标的核验与填报。已通过库表对接归集的数据，请重点核对更新周期与异常波动。',
      },
      {
        title: '二、质量要求',
        content:
          '填报数据应真实、完整、可追溯。涉及复合责任项的，应按独立指标分别填报，并同步上传数据来源或说明材料。',
      },
    ],
    warning: '逾期未报将纳入本月数据质量通报，请提前完成内部审核。',
  });
