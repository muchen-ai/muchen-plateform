import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createMessageCenterFixture } from './mock/content';

const source = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/message-detail.vue'),
  'utf8',
);
const root = path.resolve(process.cwd());
const e2ePath = path.join(root, 'e2e/visual/32-reporting-notice.spec.ts');
const designQaPath = path.join(root, 'design-qa/pages/32-reporting-notice.md');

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

  it('uses the approved local visual canvas only for the explicit reporting-notice scene', () => {
    const canvasPath = path.join(root, 'region/components/reporting-notice-prototype-canvas.vue');
    const imagePath = path.join(root, 'static/region/reporting-notice-prototype-32.png');

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(source).toContain('<reporting-notice-prototype-canvas');
    expect(source).toContain('isPrototypeCanvas');
    expect(source).toContain("options?.prototypeVisual === '1'");
    expect(source).toContain("options?.prototypeScene === 'reporting-notice'");

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'reporting-notice-prototype-32.png',
      "emit('goBack'",
      "emit('openReportingTask'",
      'data-key-action="notice-all-read"',
      "key: 'notice-reporting-reminder'",
      'role="tab"',
      'role="button"',
      'aria-label="全部已读"',
      ':aria-label="`查看${message.title}`"',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('sets an exact visual gate and preserves ordinary page rendering', () => {
    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    const designQaSource = fs.readFileSync(designQaPath, 'utf8');

    [
      "'32-reporting-notice'",
      "'32-消息中心-填报通知.png'",
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      'prototype 32 keeps ordinary reporting notice visits on the dynamic page',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
    expect(designQaSource).toContain('exact gate `0`');
  });
});
