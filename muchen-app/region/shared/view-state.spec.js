import { describe, expect, it } from 'vitest';
import {
  clampPercentage,
  createAssistantNotice,
  createOverviewHighlights,
  filterIndicatorRecords,
  isAuthorizationError,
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

  it('builds compact overview highlights without mutating the backend response', () => {
    const overview = Object.freeze({
      headlineIndicators: Object.freeze([
        Object.freeze({ code: 'A' }),
        Object.freeze({ code: 'B' }),
        Object.freeze({ code: 'C' }),
        Object.freeze({ code: 'D' }),
        Object.freeze({ code: 'E' }),
      ]),
      alerts: Object.freeze([
        Object.freeze({ id: '1' }),
        Object.freeze({ id: '2' }),
        Object.freeze({ id: '3' }),
      ]),
      topics: Object.freeze([
        Object.freeze({ id: 'a' }),
        Object.freeze({ id: 'b' }),
        Object.freeze({ id: 'c' }),
        Object.freeze({ id: 'd' }),
        Object.freeze({ id: 'e' }),
      ]),
      insight: Object.freeze({ summary: '当前期已汇总 4 项指标。' }),
    });

    expect(createOverviewHighlights(overview)).toEqual({
      indicators: overview.headlineIndicators.slice(0, 4),
      alerts: overview.alerts.slice(0, 2),
      topics: overview.topics.slice(0, 4),
      insight: '当前期已汇总 4 项指标。',
    });
    expect(overview.headlineIndicators).toHaveLength(5);
    expect(overview.alerts).toHaveLength(3);
    expect(overview.topics).toHaveLength(5);
  });

  it('keeps the decision layout useful when the selected period has no data', () => {
    expect(createOverviewHighlights({})).toEqual({
      indicators: [],
      alerts: [],
      topics: [],
      insight: '当前期暂无可用于研判的汇总数据。',
    });
  });

  it('unwraps only successful Hami response envelopes', () => {
    expect(unwrapMobileResponse({ code: 200, data: { total: 2 } })).toEqual({ total: 2 });
    expect(unwrapMobileResponse({ code: 0, data: [] })).toEqual([]);
    expect(() => unwrapMobileResponse({ code: 500, msg: '加载失败' })).toThrow('加载失败');
    expect(() => unwrapMobileResponse(false)).toThrow('数据加载失败');
  });

  it('recognizes authorization failures so demo data never bypasses access control', () => {
    expect(isAuthorizationError({ code: 401 })).toBe(true);
    expect(isAuthorizationError({ statusCode: 403 })).toBe(true);
    expect(isAuthorizationError(new Error('network unavailable'))).toBe(false);
  });

  it('filters indicator records by data state and keyword without mutating source data', () => {
    const records = Object.freeze([
      Object.freeze({
        name: '地区生产总值',
        code: 'GDP',
        departmentName: '统计局',
        value: '198.95',
      }),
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
    expect(
      normalizeRoleNames(['super', { roleName: '系统管理员' }, { roleCode: 'superAdmin' }]),
    ).toEqual(['super', '系统管理员', 'superAdmin']);
  });
});
