import { describe, expect, it } from 'vitest';
import { createAssistantNotice, resolveDataState } from './view-state';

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
});
