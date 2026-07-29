const freezeItems = (items) => Object.freeze(items.map((item) => Object.freeze({ ...item })));

const createTrend = () =>
  Object.freeze({
    months: Object.freeze(['1月', '2月', '3月', '4月', '5月', '6月']),
    actual: Object.freeze([5.3, 5.8, 6.2, 6, 6.5, 6.8]),
    target: Object.freeze([6, 6, 6, 6, 6, 6]),
  });

export const createSectorDetailFixture = () =>
  Object.freeze({
    title: '经济运行',
    subtitle: '46条责任项 · 8个责任部门',
    tag: '演示数据',
    insight: Object.freeze({
      eyebrow: 'AI板块洞察',
      title: '经济运行延续稳中向好态势',
      description:
        '工业投资和重大项目形成主要支撑，固定资产投资增速连续两月回落，建议重点关注项目开工转化。',
      updatedAt: '2026-07-27 09:30',
    }),
    summary: freezeItems([
      { label: 'GDP增速', value: '6.8%', note: '高于全省0.6pp', tone: 'navy' },
      { label: '综合健康度', value: '86', note: '较上月 +3', tone: 'blue' },
      { label: '全省排名', value: '第4', note: '提升1位', tone: 'navy' },
    ]),
    trend: createTrend(),
    indicators: freezeItems([
      {
        code: 'GDP',
        name: '地区生产总值',
        meta: '季度 · 单位：亿元',
        value: '1,258.4',
        change: '+6.8%',
        changeTone: 'positive',
        status: '正常',
        statusTone: 'normal',
      },
      {
        code: 'INDUSTRIAL_GROWTH',
        name: '规模以上工业增加值增速',
        meta: '月度 · 单位：%',
        value: '10.2',
        change: '+1.9pp',
        changeTone: 'positive',
        status: '正常',
        statusTone: 'normal',
      },
      {
        code: 'FIXED_ASSET_INVESTMENT',
        name: '固定资产投资增长率',
        meta: '月度 · 单位：%',
        value: '3.6',
        change: '-1.2pp',
        changeTone: 'negative',
        status: '预警',
        statusTone: 'warning',
      },
      {
        code: 'PUBLIC_BUDGET_REVENUE',
        name: '一般公共预算收入',
        meta: '月度 · 单位：亿元',
        value: '34.7',
        change: '+5.1%',
        changeTone: 'positive',
        status: '正常',
        statusTone: 'normal',
      },
      {
        code: 'CPI',
        name: '居民消费价格指数',
        meta: '月度 · 单位：%',
        value: '0.4',
        change: '+0.2pp',
        changeTone: 'positive',
        status: '关注',
        statusTone: 'attention',
      },
    ]),
    note: Object.freeze({
      title: '数据说明',
      description:
        '本页数值为原型演示数据；责任部门、专题与更新周期来自《部门数据共享责任清单》。',
    }),
  });
