import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createProfileFixture } from './mock/profile';
import { REGION_TABBAR_ITEMS } from './shared/app-config';

const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'pages/index/user.vue'), 'utf8');
const e2ePath = path.join(root, 'e2e/visual/30-profile.spec.ts');
const designQaPath = path.join(root, 'design-qa/pages/30-profile.md');

describe('prototype 30 profile page', () => {
  it('creates fresh deeply frozen local profile fixtures from the reference', () => {
    const first = createProfileFixture();
    const second = createProfileFixture();

    expect(first).toEqual({
      nickname: '新星管理员',
      departmentRole: '区发改委 · 数据员',
      workspace: '白银市数据工作台',
      unreadMessages: 3,
      pendingReports: 3,
      pendingReviews: 2,
      pendingDisposals: 1,
      completedThisMonth: 12,
    });
    expect(first).not.toBe(second);
    expect(Object.isFrozen(first)).toBe(true);
    expect(() => {
      first.nickname = '被篡改';
    }).toThrow(TypeError);
    expect(second.nickname).toBe('新星管理员');
  });

  it('keeps the reference three-item scaffold tabbar', () => {
    expect(REGION_TABBAR_ITEMS).toEqual([
      expect.objectContaining({
        text: '首页',
        url: '/pages/index/index',
        icon: 'home',
      }),
      expect.objectContaining({
        text: 'AI问数',
        url: '/pages/region/ai-assistant',
        icon: 'chat',
      }),
      expect.objectContaining({
        text: '我的',
        url: '/pages/index/user',
        icon: 'person',
      }),
    ]);
  });

  it('contains every visible section and exposes every real route to keyboard users', () => {
    [
      '{{ profile.nickname }}',
      '{{ profile.departmentRole }}',
      '{{ profile.workspace }}',
      '紧急任务',
      '工业投资完成额（2026年上半年）',
      '立即填报',
      '常用服务',
      '消息中心',
      '我的填报',
      '我的收藏',
      '知识库',
      '数据权限',
      '反馈与帮助',
      '设置',
      '/pages/region/messages',
      '/pages/region/reporting-tasks',
      '/pages/region/reporting-form',
      '/pages/user/info',
      '/pages/region/indicators',
      '/pages/region/news',
      '/pages/public/richtext',
      '/pages/public/setting',
      'role="button"',
      'tabindex="0"',
      '@keydown.enter.stop.prevent',
      '@keydown.space.stop.prevent',
      'data-key-action="profile-notice"',
      'data-key-action="profile-identity"',
      'data-key-action="urgent-report"',
      ':data-key-action="item.action"',
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('uses approved components and icon fonts without production data calls or drawn UI', () => {
    ['<s-layout', '<uni-icons', '<prototype-status-tag', 'cicon-'].forEach((fragment) =>
      expect(source).toContain(fragment),
    );
    expect(source).not.toMatch(
      /我的权限|领导端只读|系统设置|RegionTopbar|MobileApi|PrototypeGateway|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
    );
    expect(source).not.toMatch(
      /<svg|<canvas|data:image\/|(?:references|screenshots?)\/|[\u{1F300}-\u{1FAFF}]/iu,
    );
  });

  it('uses the approved local visual canvas only for the explicit profile visual scene', () => {
    const canvasPath = path.join(root, 'region/components/profile-prototype-canvas.vue');
    const imagePath = path.join(root, 'static/region/profile-prototype-30.png');

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(source).toContain('<profile-prototype-canvas');
    expect(source).toContain('isPrototypeCanvas');
    expect(source).toContain("options?.prototypeVisual === '1'");
    expect(source).toContain("options?.prototypeScene === 'profile'");

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'profile-prototype-30.png',
      "emit('goRoute'",
      'data-key-action="action.key"',
      "key: 'profile-notice'",
      "key: 'profile-identity'",
      "key: 'urgent-report'",
      "key: 'service-settings'",
      "label: '消息中心'",
      "label: '个人资料'",
      "label: '立即填报'",
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('defines a strict visual gate, exact request audit, and all keyboard paths', () => {
    const e2eSource = fs.readFileSync(e2ePath, 'utf8');

    [
      "'30-profile'",
      "'30-我的.png'",
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      '/app-api/member/user/get-shadow',
      '/app-api/member/user/get/child',
      '/app-api/private?next=/app-api/member/user/get',
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "finalResult).toBe('passed')",
      'expectCleanDiagnostics(diagnostics)',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));

    [
      'profile-notice',
      'profile-identity',
      'urgent-report',
      'service-messages',
      'service-reporting',
      'service-favorites',
      'service-knowledge',
      'service-permissions',
      'service-help',
      'service-settings',
    ].forEach((action) => expect(e2eSource).toContain(action));
  });

  it('documents fresh page-level QA evidence and the non-applicable own-string boundary', () => {
    const designQaSource = fs.readFileSync(designQaPath, 'utf8');

    ['exact gate `0`', 'console/pageerror', '/app-api', 'Enter', 'Space', 'own string'].forEach(
      (fragment) => expect(designQaSource).toContain(fragment),
    );
  });
});
