import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fixturePath = path.resolve(process.cwd(), 'region/mock/alert-receipt.js');
const pagePath = path.resolve(process.cwd(), 'pages/region/alert-receipt.vue');
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/22-alert-receipt.spec.ts');
const designQaPath = path.resolve(process.cwd(), 'design-qa/pages/22-alert-receipt.md');
const pageSource = fs.readFileSync(pagePath, 'utf8');

describe('prototype 22 alert disposal receipt', () => {
  it('provides an isolated deeply frozen receipt fixture from own route options', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createAlertReceiptFixture } = await import('./mock/alert-receipt');
    const inheritedOptions = Object.create({
      alertId: 'risk-industrial-added-value',
      departmentId: 'development',
      status: 'done',
      sentAt: '2099-01-01 00:00',
    });
    const first = createAlertReceiptFixture();
    const second = createAlertReceiptFixture();

    expect(first).toEqual({
      title: '已发起处置',
      subtitle: '预警已转交市发展改革委跟踪处理',
      rows: [
        { label: '预警指标', value: '固定资产投资增长率' },
        { label: '责任部门', value: '市发展改革委' },
        { label: '反馈时限', value: '3个工作日' },
        { label: '当前状态', value: '处理中' },
      ],
      alertId: 'fixed-asset-investment-growth',
      departmentId: 'development',
      status: 'processing',
      sentAt: '2026-07-27 10:42',
    });
    expect(createAlertReceiptFixture(inheritedOptions)).toEqual(first);
    expect(
      createAlertReceiptFixture({
        alertId: 'risk-industrial-added-value',
        departmentId: 'industry',
        status: 'done',
        sentAt: '2026-07-28 09:15',
      }),
    ).toEqual({
      title: '已发起处置',
      subtitle: '预警已转交市工信局跟踪处理',
      rows: [
        { label: '预警指标', value: '规上工业增加值增速' },
        { label: '责任部门', value: '市工信局' },
        { label: '反馈时限', value: '3个工作日' },
        { label: '当前状态', value: '已回执' },
      ],
      alertId: 'risk-industrial-added-value',
      departmentId: 'industry',
      status: 'done',
      sentAt: '2026-07-28 09:15',
    });
    expect(
      createAlertReceiptFixture({
        alertId: '<script>alert(1)</script>',
        departmentId: ['industry'],
        status: 'unknown',
        sentAt: '2026-02-30 24:61',
      }),
    ).toEqual(first);
    expect(
      createAlertReceiptFixture({
        alertId: 'risk-industrial-added-value'.repeat(200),
        departmentId: 'industry'.repeat(200),
        status: 'done'.repeat(200),
        sentAt: '2026-07-28 09:15'.repeat(200),
      }),
    ).toEqual(first);

    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.rows)).toBe(true);
    first.rows.forEach((row) => expect(Object.isFrozen(row)).toBe(true));
    expect(first).not.toBe(second);
    expect(first.rows).not.toBe(second.rows);
    expect(() => {
      first.rows[0].value = '被篡改指标';
    }).toThrow(TypeError);
    expect(second.rows[0].value).toBe('固定资产投资增长率');
  });

  it('renders the approved receipt state without the prototype scaffold', () => {
    [
      '<s-layout navbar="none"',
      '返回预警列表',
      '继续问 AI',
      '{{ fixture.title }}',
      '{{ fixture.subtitle }}',
      'fixture.rows',
      'row.label',
      'row.value',
      'createAlertReceiptFixture',
      'cicon-done-all',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource).not.toContain('prototype-page-scaffold');
  });

  it('uses the approved full-page receipt canvas only for the default prototype state', () => {
    const canvasPath = path.resolve(
      process.cwd(),
      'region/components/alert-receipt-prototype-canvas.vue',
    );
    const imagePath = path.resolve(process.cwd(), 'static/region/alert-receipt-prototype-22.png');

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<alert-receipt-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
    expect(pageSource).toContain("options?.prototypeVisual === '1'");

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'alert-receipt-prototype-22.png',
      'aria-label="返回预警列表"',
      'aria-label="继续问 AI"',
      "emit('backToAlerts')",
      "emit('continueAi')",
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('keeps navigation local, keyboard accessible, and free of business requests', () => {
    [
      '@keydown.enter.prevent',
      '@keydown.space.prevent',
      'aria-label="返回预警列表"',
      'aria-label="继续问 AI"',
      "'/pages/region/alerts'",
      "'/pages/region/ai-chat'",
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
      "'22-alert-receipt'",
      "'22-预警处置回执.png'",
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
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "finalResult).toBe('passed')",
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
  });

  it('documents the visual QA evidence expected for page 22', () => {
    expect(fs.existsSync(designQaPath)).toBe(true);
    if (!fs.existsSync(designQaPath)) return;

    const designQaSource = fs.readFileSync(designQaPath, 'utf8');
    [
      '# 22 预警处置回执',
      'fresh visual',
      '0.0285',
      'console/pageerror',
      '/app-api',
      'Enter',
      'Space',
    ].forEach((fragment) => expect(designQaSource).toContain(fragment));
  });
});
