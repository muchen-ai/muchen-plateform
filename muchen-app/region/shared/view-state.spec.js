import { describe, expect, it } from 'vitest';
import {
  clampPercentage,
  createAssistantNotice,
  filterIndicatorRecords,
  normalizeRoleNames,
  resolveDataState,
  unwrapMobileResponse,
} from './view-state';

describe('regional view state', () => {
  it('marks an unavailable reporting projection as an explicit empty state', () => {
    expect(resolveDataState({ status: 'unavailable' })).toEqual({
      kind: 'empty',
      title: '当前期暂无数据',
      action: '重新加载',
    });
  });

  it('does not present the pending question feature as an available AI answer', () => {
    expect(createAssistantNotice()).toEqual({
      title: '问数能力准备中',
      description: '当前版本暂未接入智能问数服务。',
      action: '我知道了',
    });
  });

  it('unwraps only successful Hami response envelopes', () => {
    expect(unwrapMobileResponse({ code: 200, data: { total: 2 } })).toEqual({ total: 2 });
    expect(unwrapMobileResponse({ code: 0, data: [] })).toEqual([]);
    expect(() => unwrapMobileResponse({ code: 500, msg: '加载失败' })).toThrow('加载失败');
    expect(() => unwrapMobileResponse(false)).toThrow('数据加载失败');
  });

  it('filters indicator records by data state and keyword without mutating source data', () => {
    const records = Object.freeze([
      Object.freeze({ name: '地区生产总值', code: 'GDP', departmentName: '统计局', value: '198.95' }),
      Object.freeze({ name: '水资源总量', code: 'WATER', departmentName: '水利局', value: null }),
    ]);

    expect(filterIndicatorRecords(records, { status: 'available', keyword: '统计' })).toEqual([
      records[0],
    ]);
    expect(filterIndicatorRecords(records, { status: 'missing', keyword: '' })).toEqual([
      records[1],
    ]);
    expect(records).toHaveLength(2);
  });

  it('clamps progress and presents role names from either role objects or strings', () => {
    expect(clampPercentage(104.2)).toBe(100);
    expect(clampPercentage(-2)).toBe(0);
    expect(clampPercentage('66.67')).toBe(66.67);
    expect(normalizeRoleNames(['super', { roleName: '系统管理员' }, { roleCode: 'superAdmin' }])).toEqual([
      'super',
      '系统管理员',
      'superAdmin',
    ]);
  });
});
