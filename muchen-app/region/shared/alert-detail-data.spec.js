import { describe, expect, it } from 'vitest';
import { mergeAlertDetailIntoFixture } from './alert-detail-data';

const fallback = {
  id: 'fixed-asset-investment',
  indicatorName: '固定资产投资增长率',
  periodLabel: '2026年6月',
  trend: { values: [8.6, 7.8, 6.7], months: ['1月', '2月', '3月'] },
  causes: [{ label: '演示原因', text: '不应出现在实时详情中' }],
  actions: ['不应沿用演示处置建议'],
};

describe('mergeAlertDetailIntoFixture', () => {
  it('maps the server alert summary and removes demo-only analysis details', () => {
    const result = mergeAlertDetailIntoFixture(fallback, {
      id: 42,
      periodValue: '2026-07',
      level: 'high',
      title: '工业投资增速低于序时进度',
      description: '6月工业投资同比下降，需核查项目转化情况。',
      source: '市发展改革委',
    });

    expect(result).toMatchObject({
      id: 42,
      indicatorName: '工业投资增速低于序时进度',
      periodLabel: '2026年7月',
      responsibleDepartment: '市发展改革委',
      impactLevel: '较高',
      changeSummary: '6月工业投资同比下降，需核查项目转化情况。',
      currentValue: '—',
    });
    expect(result.trend.values).toEqual([]);
    expect(result.causes).toEqual([
      { label: '预警依据', text: '6月工业投资同比下降，需核查项目转化情况。' },
    ]);
    expect(result.actions).toEqual([]);
  });

  it('keeps a clear placeholder when the response has no detail text', () => {
    const result = mergeAlertDetailIntoFixture(fallback, { id: 7, periodValue: '2026-06' });

    expect(result.indicatorName).toBe('风险预警');
    expect(result.changeSummary).toBe('暂无可核验风险依据');
    expect(result.responsibleDepartment).toBe('责任部门待确认');
    expect(result.causes).toEqual([]);
    expect(result.actions).toEqual([]);
  });
});
