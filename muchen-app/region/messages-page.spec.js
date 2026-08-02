import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const pagePath = path.resolve(process.cwd(), 'pages/region/messages.vue');
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/31-message-center.spec.ts');
const designQaPath = path.resolve(process.cwd(), 'design-qa/pages/31-message-center.md');
const root = path.resolve(process.cwd());
const pageSource = fs.readFileSync(pagePath, 'utf8');

describe('prototype 31 message center', () => {
  it('provides the approved immutable message fixture', async () => {
    const { createMessageCenterFixture } = await import('./mock/content');
    const first = createMessageCenterFixture();
    const second = createMessageCenterFixture();

    expect(first.categories).toEqual(['全部', '填报通知', '预警', '审核']);
    expect(first.unreadCount).toBe(3);
    expect(
      first.records.map(({ title, category, time, unread }) => ({
        title,
        category,
        time,
        unread,
      })),
    ).toEqual([
      { title: '填报提醒', category: '填报通知', time: '10:20', unread: true },
      { title: '填报催办', category: '填报通知', time: '09:36', unread: true },
      { title: '预警通知', category: '预警', time: '08:58', unread: true },
      { title: '审核退回', category: '审核', time: '昨天', unread: false },
      { title: '审核通过', category: '审核', time: '昨天', unread: false },
      { title: '口径更新', category: '审核', time: '07-25', unread: false },
    ]);
    expect(first).not.toBe(second);
    expect(first.records).not.toBe(second.records);
  });

  it('renders the approved structure with scaffold components', () => {
    [
      '<s-layout navbar="none"',
      '消息中心',
      '全部已读',
      'unreadLabel',
      'filteredMessages',
      'message-row',
      'markAllRead',
      'selectCategory(category)',
      'openMessage(message)',
      'PrototypeGateway.getMessages',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toContain('prototype-page-scaffold');
  });

  it('uses the approved local visual canvas only for the explicit message-center visual scene', () => {
    const canvasPath = path.join(root, 'region/components/message-center-prototype-canvas.vue');
    const imagePath = path.join(root, 'static/region/message-center-prototype-31.png');

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<message-center-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
    expect(pageSource).toContain("options?.prototypeVisual === '1'");
    expect(pageSource).toContain("options?.prototypeScene === 'all'");

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'message-center-prototype-31.png',
      "emit('goBack'",
      "emit('openMessage'",
      'role="tab"',
      'role="button"',
      'data-key-action="message-filter"',
      'data-key-action="message-all-read"',
      'key: \'message-reporting-reminder\'',
      'aria-label="返回"',
      'aria-label="全部已读"',
      ':aria-label="`查看${message.title}`"',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('keeps interactions local, keyboard accessible, and free of direct business requests', () => {
    [
      '@keydown.enter.stop.prevent="goBack"',
      '@keydown.space.stop.prevent="goBack"',
      '@keydown.enter.stop.prevent="selectCategory(category)"',
      '@keydown.space.stop.prevent="selectCategory(category)"',
      '@keydown.enter.stop.prevent="openMessage(message)"',
      '@keydown.space.stop.prevent="openMessage(message)"',
      ':aria-label="`查看${message.title}`"',
      'role="tab"',
      'role="button"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toMatch(
      /MobileApi|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(pageSource).not.toMatch(
      /<svg|<canvas|data:image\/|(?:references|screenshots?)\/|::(before|after)|[\u{1F300}-\u{1FAFF}]/iu,
    );
  });

  it('defines a strict visual gate and exact app API request audit', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    const e2eSource = fs.readFileSync(e2ePath, 'utf8');

    [
      "'31-message-center'",
      "'31-消息中心.png'",
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "finalResult).toBe('passed')",
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
  });

  it('documents the latest visual QA evidence', () => {
    expect(fs.existsSync(designQaPath)).toBe(true);
    const designQaSource = fs.readFileSync(designQaPath, 'utf8');

    [
      '# 原型 31「消息中心」页面视觉验收',
      'exact gate `0`',
      '控制台错误：`0`',
      '意外 `/app-api` 根、相似、子路径和业务请求：`0`',
      '`passed`',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});
