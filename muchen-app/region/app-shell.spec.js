import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();

describe('regional app shell', () => {
  it('does not initialize the unrelated scaffold backend at application launch', () => {
    const appSource = fs.readFileSync(path.join(root, 'App.vue'), 'utf8');
    expect(appSource).not.toContain('MuchenInit');
  });

  it('uses the regional home page instead of the decoration-template layout', () => {
    const pageSource = fs.readFileSync(path.join(root, 'pages/index/index.vue'), 'utf8');
    expect(pageSource).toContain('区域智能问数');
    expect(pageSource).not.toContain('s-layout');
  });

  it('guards every leadership page and rejects non-leadership login results', () => {
    const protectedPages = [
      'pages/index/index.vue',
      'pages/region/indicators.vue',
      'pages/region/indicator-detail.vue',
      'pages/region/alerts.vue',
      'pages/region/alert-detail.vue',
      'pages/region/departments.vue',
      'pages/region/department-detail.vue',
      'pages/region/brief.vue',
      'pages/region/assistant.vue',
      'pages/region/profile.vue',
    ];
    protectedPages.forEach((page) => {
      expect(fs.readFileSync(path.join(root, page), 'utf8')).toContain('ensureLeadershipAccess');
    });
    expect(fs.readFileSync(path.join(root, 'pages/region/login.vue'), 'utf8')).toContain('isLeadershipUser');
  });
});
