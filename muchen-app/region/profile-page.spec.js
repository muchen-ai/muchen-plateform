import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createProfileFixture } from './mock/profile';
import { REGION_TABBAR_ITEMS } from './shared/app-config';

const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'pages/index/user.vue'), 'utf8');

describe('prototype 30 profile page', () => {
  it('uses the exact deterministic profile content from the reference', () => {
    expect(createProfileFixture()).toMatchObject({
      nickname: '新星管理员',
      departmentRole: '区发改委 · 数据员',
      workspace: '白银市数据工作台',
      unreadMessages: 3,
      pendingReports: 3,
      pendingReviews: 2,
      pendingDisposals: 1,
      completedThisMonth: 12,
    });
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

  it('contains every visible reference section and its real interaction route', () => {
    [
      '新星管理员',
      '区发改委 · 数据员',
      '白银市数据工作台',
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
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('does not render the previous leadership-only profile or call a backend', () => {
    expect(source).not.toMatch(/我的权限|领导端只读|系统设置|RegionTopbar|MobileApi|fetch\(/);
  });
});
