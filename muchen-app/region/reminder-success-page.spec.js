import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fixturePath = path.resolve(process.cwd(), 'region/mock/reminder-success.js');
const pagePath = path.resolve(process.cwd(), 'pages/region/reminder-success.vue');
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/18-reminder-success.spec.ts');
const pageSource = fs.readFileSync(pagePath, 'utf8');

describe('prototype 18 reminder success', () => {
  it('provides an isolated deeply frozen success fixture from own route options', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createReminderSuccessFixture } = await import('./mock/reminder-success');
    const inheritedOptions = Object.create({
      departmentIds: 'environment',
      channelIds: 'sms',
      sentAt: '2099-01-01 00:00',
    });
    const first = createReminderSuccessFixture();
    const second = createReminderSuccessFixture();

    expect(first).toEqual({
      coveredDepartmentCount: 2,
      ownerCount: 4,
      channelText: '站内消息、短信',
      sentAt: '2026-07-27 10:36',
    });
    expect(createReminderSuccessFixture(inheritedOptions)).toEqual(first);
    expect(
      createReminderSuccessFixture({
        departmentIds: 'housing,agriculture,environment,unknown',
        channelIds: 'sms,in-app,unknown',
        sentAt: '2026-07-28 09:15',
      }),
    ).toEqual({
      coveredDepartmentCount: 3,
      ownerCount: 5,
      channelText: '短信、站内消息',
      sentAt: '2026-07-28 09:15',
    });
    expect(
      createReminderSuccessFixture({
        departmentIds: 42,
        channelIds: ['sms'],
        sentAt: '<script>alert(1)</script>',
      }),
    ).toEqual(first);
    expect(
      createReminderSuccessFixture({
        departmentIds: 'environment',
        channelIds: 'sms',
        sentAt: '2026-02-30 24:61',
      }),
    ).toEqual({
      coveredDepartmentCount: 1,
      ownerCount: 1,
      channelText: '短信',
      sentAt: '2026-07-27 10:36',
    });
    expect(
      createReminderSuccessFixture({
        departmentIds: 'environment,'.repeat(500),
        channelIds: 'sms,'.repeat(1000),
        sentAt: '2026-07-28 09:15'.repeat(300),
      }),
    ).toEqual(first);

    expect(Object.isFrozen(first)).toBe(true);
    expect(first).not.toBe(second);
  });

  it('renders the approved success state without the prototype scaffold', () => {
    [
      '<s-layout navbar="none"',
      '催办已发送',
      '通知已发送至相关部门责任人',
      '覆盖部门',
      '责任人数',
      '通知渠道',
      '发送时间',
      '返回填报进度',
      '继续催办其他部门',
      'createReminderSuccessFixture',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toContain('prototype-page-scaffold');
  });

  it('uses the approved full-page canvas for the default success confirmation', () => {
    const canvasPath = path.resolve(
      process.cwd(),
      'region/components/reminder-success-prototype-canvas.vue',
    );
    const assetPath = path.resolve(
      process.cwd(),
      'static/region/reminder-success-prototype-18.png',
    );

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(assetPath)).toBe(true);
    expect(pageSource).toContain('reminder-success-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
  });

  it('keeps routing local, keyboard accessible, and free of production data calls', () => {
    [
      '@keydown.enter.prevent',
      '@keydown.space.prevent',
      'aria-label="返回填报进度"',
      'aria-label="继续催办其他部门"',
      "'/pages/region/reporting-progress'",
      "'/pages/region/report-reminder'",
      'onLoad((options = {}) =>',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toMatch(
      /MobileApi|PrototypeGateway|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(pageSource).not.toMatch(
      /<svg|<canvas|data:image\/|(?:references|screenshots?)\/|::(before|after)|[\u{1F300}-\u{1FAFF}]/iu,
    );
    expect(pageSource).not.toContain('@/e2e/visual/references');
    expect(pageSource).not.toContain('document.querySelector');
  });

  it('defines a strict visual e2e gate and exact app API request audit', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    [
      "'18-reminder-success'",
      "'18-催办成功.png'",
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      "'http://127.0.0.1:18300/app-api'",
      '/app-api/member/user/get-shadow',
      '/app-api/member/user/get/child',
      '/app-api/private?next=/app-api/member/user/get',
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      "finalResult).toBe('passed')",
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
  });
});
