import { describe, expect, it } from 'vitest';
import { mergeIndicatorDetailIntoFixture } from './indicator-detail-data';

describe('indicator detail live data adapter', () => {
  const fixture = {
    code: 'GDP',
    header: {
      title: '演示指标',
      subtitle: '经济态势 · 演示部门',
      badge: '演示数据',
    },
    summary: {
      value: '1,258.4',
      unit: '亿元',
      period: '2026年上半年',
      yearOnYear: '+6.8%',
      targetProgress: '52.4%',
      updatedAt: '2026-07-26 18:20',
      source: '演示部门',
    },
    trend: { title: '趋势分析', points: [{ period: '26Q2', value: 6.8 }], insight: '演示分析' },
    comparison: { title: '全省对比', rows: [{ label: '白银市' }] },
    interpretation: {
      title: 'AI专业解读',
      confidence: '可信度96%',
      description: '演示结论',
      bullets: ['演示要点'],
      action: '追问这个指标',
    },
    definitions: { title: '指标口径', rows: [{ label: '更新频率', value: '季度' }] },
  };

  it('uses backend metadata without presenting synthetic values as live facts', () => {
    expect(
      mergeIndicatorDetailIntoFixture(
        fixture,
        {
          code: 'GDP',
          name: '地区生产总值',
          unit: '亿元',
          deptName: '市统计局',
          status: 0,
        },
        '2026-06',
      ),
    ).toMatchObject({
      code: 'GDP',
      header: {
        title: '地区生产总值',
        subtitle: '指标元数据 · 市统计局',
        badge: '实时指标',
      },
      summary: {
        value: '暂无',
        unit: '亿元',
        period: '2026年6月',
        yearOnYear: '—',
        targetProgress: '—',
        updatedAt: '—',
        source: '市统计局',
      },
      trend: { points: [], insight: '后台暂未提供历史序列，待汇总数据接入后展示。' },
      comparison: { rows: [] },
      interpretation: {
        title: '指标说明',
        description: '当前页面展示已登记指标元数据，不生成分析结论。',
        bullets: [],
      },
    });
  });

  it('does not mutate the prototype fixture when the response is incomplete', () => {
    const result = mergeIndicatorDetailIntoFixture(fixture, {}, '');
    expect(result).not.toBe(fixture);
    expect(result.header).not.toBe(fixture.header);
    expect(fixture.header.title).toBe('演示指标');
    expect(result.summary.value).toBe('暂无');
    expect(result.header.badge).toBe('实时指标');
  });
});
