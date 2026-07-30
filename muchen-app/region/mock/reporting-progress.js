const reportingProgressTemplate = Object.freeze({
  period: '2026年7月重点指标上报',
  summary: Object.freeze({
    completion: 76,
    reported: 38,
    pending: 8,
    overdue: 4,
    remaining: '4天 08:32:16',
  }),
  departments: Object.freeze([
    Object.freeze({
      id: 'statistics',
      name: '市统计局',
      reported: 27,
      total: 28,
      completion: 96,
      status: '正常',
      pending: 1,
      overdue: 0,
    }),
    Object.freeze({
      id: 'finance',
      name: '市财政局',
      reported: 14,
      total: 16,
      completion: 88,
      status: '待填2',
      pending: 2,
      overdue: 0,
    }),
    Object.freeze({
      id: 'environment',
      name: '市生态环境局',
      reported: 12,
      total: 15,
      completion: 80,
      status: '待填3',
      pending: 3,
      overdue: 0,
    }),
    Object.freeze({
      id: 'housing',
      name: '市住房城乡建设局',
      reported: 8,
      total: 13,
      completion: 62,
      status: '逾期2',
      pending: 3,
      overdue: 2,
    }),
    Object.freeze({
      id: 'agriculture',
      name: '市农业农村局',
      reported: 11,
      total: 19,
      completion: 58,
      status: '逾期1',
      pending: 7,
      overdue: 1,
    }),
  ]),
});

export const createReportingProgressFixture = () => {
  const summary = Object.freeze({ ...reportingProgressTemplate.summary });
  const departments = Object.freeze(
    reportingProgressTemplate.departments.map((department) =>
      Object.freeze({ ...department }),
    ),
  );

  return Object.freeze({
    period: reportingProgressTemplate.period,
    summary,
    departments,
  });
};
