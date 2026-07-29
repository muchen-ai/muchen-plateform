const freezeItems = (items) => Object.freeze(items.map((item) => Object.freeze({ ...item })));

export const createReportSuccessFixture = () =>
  Object.freeze({
    title: '提交成功',
    subtitle: '指标数据已进入部门审核流程',
    details: freezeItems([
      { label: '指标', value: '工业投资完成额' },
      { label: '统计周期', value: '2026年上半年' },
      { label: '本期数值', value: '85,640 万元' },
      { label: '同比增速', value: '8.4%' },
      { label: '数据来源', value: '工业投资统计月报' },
      { label: '来源附件', value: '工业投资统计月报.jpg' },
      { label: '提交时间', value: '2026-07-27 11:08' },
    ]),
    steps: freezeItems([
      { id: 'submitted', title: '数据员提交', note: '07-27 11:08', state: 'complete' },
      { id: 'review', title: '部门审核', note: '预计1个工作日', state: 'current' },
      { id: 'archived', title: '归集入库', note: '审核通过后自动完成', state: 'pending' },
    ]),
  });
