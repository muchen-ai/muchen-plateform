import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createMessageCenterFixture } from './mock/content';

const source = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/message-detail.vue'),
  'utf8',
);

describe('prototype 32 reporting notice page', () => {
  it('uses only the two reporting notices from the message fixture', () => {
    const notices = createMessageCenterFixture().records.filter(
      (message) => message.category === '填报通知',
    );

    expect(notices).toHaveLength(2);
    expect(notices.map((message) => message.title)).toEqual(['填报提醒', '填报催办']);
    expect(notices.every((message) => message.unread)).toBe(true);
  });

  it('renders the approved filtered message-center structure', () => {
    [
      '消息中心',
      'messageSummary',
      '全部已读',
      '填报通知',
      'message-card',
      'markAllRead',
      'openReportingTask',
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('opens the reporting task flow and never uses the placeholder', () => {
    expect(source).toContain('/pages/region/reporting-tasks');
    expect(source).not.toMatch(
      /prototype-page-scaffold|PrototypePageScaffold|MobileApi|fetch\(/,
    );
  });
});
