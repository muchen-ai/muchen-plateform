import { describe, expect, it } from 'vitest';
import { mergeDepartmentDetailIntoFixture } from './department-detail-data';

describe('department detail live data adapter', () => {
  const fixture = {
    header: { title: '市统计局', subtitle: '演示', timeliness: '及时率96%' },
    profile: { name: '白银市统计局', responsibilityCount: 27, updatedAt: '2026-07-26 18:20' },
    summary: [
      { label: '按期更新', value: 26, note: '96.3%', tone: 'primary' },
      { label: '待核验', value: 1, note: '需在2日内完成', tone: 'warning' },
      { label: '数据质量', value: 92, note: '优秀', tone: 'positive' },
    ],
    categories: [{ key: 'demo', name: '演示分类' }],
    updates: [{ code: 'GDP', name: '演示指标' }],
    contact: { name: '王老师', deadline: '省统计局发布后更新' },
  };

  it('maps backend department progress and removes unprovided detail data', () => {
    expect(
      mergeDepartmentDetailIntoFixture(
        fixture,
        {
          id: 7,
          name: '市统计局',
          indicatorCount: 27,
          taskCount: 10,
          submittedTaskCount: 8,
          completionRate: '80%',
        },
        '2026-06',
      ),
    ).toMatchObject({
      header: { title: '市统计局', timeliness: '及时率80%' },
      profile: { name: '市统计局', responsibilityCount: 27, updatedAt: '2026年6月' },
      summary: [
        { label: '按期更新', value: 8, note: '80%' },
        { label: '待核验', value: 2, note: '当前期待补齐' },
        { label: '数据质量', value: 80, note: '待提升' },
      ],
      categories: [],
      updates: [],
      contact: { name: '—', deadline: '—' },
    });
  });

  it('returns a new object when backend response is partial', () => {
    const result = mergeDepartmentDetailIntoFixture(fixture, {}, '');
    expect(result).not.toBe(fixture);
    expect(result.profile).not.toBe(fixture.profile);
    expect(result.header.title).toBe('市统计局');
    expect(result.summary[0].value).toBe(0);
    expect(fixture.summary[0].value).toBe(26);
  });
});
