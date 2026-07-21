export function resolveDataState(overview) {
  if (overview?.status === 'unavailable') {
    return { kind: 'empty', title: '当前期暂无数据', action: '重新加载' };
  }
  if (overview?.status === 'stale') {
    return { kind: 'stale', title: '当前期数据待更新', action: '查看最近数据' };
  }
  return { kind: 'ready', title: '', action: '' };
}

export function createAssistantNotice() {
  return {
    title: '问数能力准备中',
    description: '当前版本暂未接入智能问数服务。',
    action: '我知道了',
  };
}
