import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const pagePath = path.resolve(process.cwd(), 'pages/region/announcement-detail.vue');
const fixturePath = path.resolve(process.cwd(), 'region/mock/announcement-detail.js');
const pageSource = fs.readFileSync(pagePath, 'utf8');

describe('prototype 12 reporting deadline announcement detail', () => {
  it('provides a fresh deeply immutable announcement fixture matching the approved copy', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createReportingDeadlineAnnouncementFixture } =
      await import('./mock/announcement-detail');
    const first = createReportingDeadlineAnnouncementFixture();
    const second = createReportingDeadlineAnnouncementFixture();

    expect(first).toMatchObject({
      category: '填报通知',
      title: '关于做好2026年7月重点指标填报工作的通知',
      source: '市大数据中心',
      publishedAt: '2026-07-27 09:00',
      deadline: '2026-07-31\n18:00',
      scope: '23个责任部门',
      taskCount: '40项重点指标',
      warning: '逾期未报将纳入本月数据质量通报，请提前完成内部审核。',
    });
    expect(first.sections.map(({ title }) => title)).toEqual(['一、填报要求', '二、质量要求']);
    expect(first).not.toBe(second);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.stats)).toBe(true);
    expect(Object.isFrozen(first.sections)).toBe(true);
    expect(first.sections.every(Object.isFrozen)).toBe(true);
  });

  it('uses the existing Uni component stack and local fixture without backend access', () => {
    [
      '<s-layout',
      '<uni-icons',
      "createReportingDeadlineAnnouncementFixture",
      '公告详情',
      '查看我的任务',
      "sheep.$router.go('/pages/region/reporting-tasks'",
      '@tap="goBack"',
      '@keydown.enter.stop.prevent="goBack"',
      '@tap="openReportingTasks"',
      '@keydown.enter.stop.prevent="openReportingTasks"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));

    expect(pageSource).not.toContain('prototype-page-scaffold');
    expect(pageSource).not.toMatch(/MobileApi|PrototypeGateway|fetch\(|\/app-api\//);
    expect(pageSource).not.toMatch(/::(before|after)/);
    expect(pageSource).not.toMatch(/<svg|data:image\/svg|data:image\/(?:png|jpeg|webp)/);
  });
});
