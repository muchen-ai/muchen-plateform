const toText = (value, fallback = '') => {
  const text = String(value ?? '').trim();
  return text || fallback;
};

const formatPeriod = (periodValue) => {
  const [year, month] = String(periodValue || '').split('-');
  return year && month ? `${year}年${Number(month)}月` : '当前期';
};

export const mergeIndicatorDetailIntoFixture = (
  fixture,
  payload = {},
  periodValue = '',
) => {
  const name = toText(payload.name, fixture?.header?.title || '未命名指标');
  const code = toText(payload.code, fixture?.code || '');
  const unit = toText(payload.unit, '—');
  const department = toText(payload.deptName, '责任部门待确认');
  return {
    ...fixture,
    code,
    header: {
      ...fixture.header,
      title: name,
      subtitle: `指标元数据 · ${department}`,
      badge: '实时指标',
    },
    summary: {
      ...fixture.summary,
      value: '暂无',
      unit,
      period: formatPeriod(periodValue),
      yearOnYear: '—',
      targetProgress: '—',
      updatedAt: '—',
      source: department,
    },
    trend: {
      ...fixture.trend,
      points: [],
      insight: '后台暂未提供历史序列，待汇总数据接入后展示。',
    },
    comparison: {
      ...fixture.comparison,
      rows: [],
    },
    interpretation: {
      ...fixture.interpretation,
      title: '指标说明',
      confidence: '',
      description: '当前页面展示已登记指标元数据，不生成分析结论。',
      bullets: [],
      action: '返回指标列表',
    },
    definitions: {
      ...fixture.definitions,
      rows: [
        { label: '指标编码', value: code || '—' },
        { label: '计量单位', value: unit },
        { label: '责任部门', value: department },
        { label: '数据状态', value: payload.status === 0 ? '已启用' : '待确认' },
      ],
    },
  };
};
