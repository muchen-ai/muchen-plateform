import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createMessageCenterFixture } from './mock/content';

const appRoot = process.cwd();
const source = fs.readFileSync(path.resolve(appRoot, 'pages/region/messages.vue'), 'utf8');

describe('prototype 31 message center page', () => {
  it('provides the deterministic categories and six reference messages', () => {
    const fixture = createMessageCenterFixture();

    expect(fixture.categories).toEqual(['全部', '填报通知', '预警', '审核']);
    expect(fixture.unreadCount).toBe(3);
    expect(fixture.records).toHaveLength(6);
    expect(fixture.records.map((item) => item.title)).toEqual([
      '填报提醒',
      '填报催办',
      '预警通知',
      '审核退回',
      '审核通过',
      '口径更新',
    ]);
  });

  it('keeps unread and read messages explicit instead of deriving them from order', () => {
    const fixture = createMessageCenterFixture();

    expect(fixture.records.filter((item) => item.unread)).toHaveLength(3);
    expect(fixture.records.filter((item) => !item.unread)).toHaveLength(3);
  });

  it('contains every visible reference section and real interaction hooks', () => {
    [
      '消息中心',
      'unreadLabel',
      '全部已读',
      'message-card',
      'selectCategory',
      'markAllRead',
      'openMessage',
    ].forEach((fragment) => expect(source).toContain(fragment));

    expect(createMessageCenterFixture().records[0].target).toBe(
      '/pages/region/message-detail',
    );
  });

  it('does not use the generic placeholder scaffold or access a backend', () => {
    expect(source).not.toMatch(/prototype-page-scaffold|PrototypePageScaffold|MobileApi|fetch\(/);
  });
});
