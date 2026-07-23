import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const mainPages = [
  ['pages/index/index.vue', '/pages/index/index'],
  ['pages/region/indicators.vue', '/pages/region/indicators'],
  ['pages/region/alerts.vue', '/pages/region/alerts'],
  ['pages/region/departments.vue', '/pages/region/departments'],
  ['pages/index/user.vue', '/pages/index/user'],
];

const detailPages = [
  'pages/region/indicator-detail.vue',
  'pages/region/alert-detail.vue',
  'pages/region/department-detail.vue',
  'pages/region/brief.vue',
];

describe('regional leadership pages', () => {
  it.each(mainPages)(
    '%s uses the scaffold layout, matching tabbar and account modal guard',
    (file, tabbar) => {
      const source = readSource(file);

      expect(source).toContain('<s-layout');
      expect(source).toContain(`tabbar="${tabbar}"`);
      expect(source).toContain("showAuthModal('accountLogin')");
      expect(source).toContain('userStore.isLogin');
    },
  );

  it.each(detailPages)('%s uses the scaffold layout without a bottom tabbar', (file) => {
    const source = readSource(file);

    expect(source).toContain('<s-layout');
    expect(source).not.toMatch(/tabbar="\/pages\//);
    expect(source).toContain("showAuthModal('accountLogin')");
    expect(source).toContain('userStore.isLogin');
  });

  it('builds overview from scaffold blocks and only exposes a pending question entry', () => {
    const source = readSource('pages/index/index.vue');

    ['<s-block', '<s-menu-grid', '<uni-card', '<overview-trend-chart'].forEach((fragment) =>
      expect(source).toContain(fragment),
    );
    expect(source).toContain('问数能力准备中');
    [
      '/static/regional/home-hero-city-background.png',
      '/static/regional/home-hero-assistant.png',
      '/static/regional/home-hero-wave.png',
    ].forEach((asset) => expect(source).toContain(asset));
    expect(source).not.toContain('/static/regional/home-hero-city-assistant.png');
    expect(source).not.toMatch(/Langflow|MCP|Text2SQL|fetch\(|WebSocket|EventSource/);
  });

  it('uses scaffold list, search, tabs, progress and empty state components for business pages', () => {
    const requirements = {
      'pages/region/indicators.vue': [
        '<su-tabs',
        '<uni-easyinput',
        '<uni-list',
        '<uni-card',
        '<s-empty',
      ],
      'pages/region/alerts.vue': ['<su-tabs', '<uni-list', '<uni-card', '<s-empty'],
      'pages/region/departments.vue': ['<s-menu-grid', '<su-progress', '<s-empty'],
      'pages/region/indicator-detail.vue': ['<uni-list', '<uni-card', '<su-progress', '<s-empty'],
      'pages/region/alert-detail.vue': ['<uni-list', '<uni-card', '<s-empty'],
      'pages/region/department-detail.vue': ['<uni-list', '<uni-card', '<su-progress', '<s-empty'],
      'pages/region/brief.vue': ['<uni-list', '<uni-card', '<s-empty'],
    };

    Object.entries(requirements).forEach(([file, fragments]) => {
      const source = readSource(file);
      fragments.forEach((fragment) =>
        expect(source, `${file} should contain ${fragment}`).toContain(fragment),
      );
    });
  });

  it('does not reintroduce removed pages, local token storage or a second UI component prefix', () => {
    const pageSources = [...mainPages.map(([file]) => file), ...detailPages]
      .map(readSource)
      .join('\n');

    expect(fs.existsSync(path.join(root, 'pages/region/login.vue'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'pages/region/profile.vue'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'pages/region/assistant.vue'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'region/components/RegionalTabbar.vue'))).toBe(false);
    expect(pageSources).not.toMatch(/regional-token|region-token|<u-[a-z]/);
    expect(pageSources).not.toMatch(/localStorage|setStorageSync\(['"]regional/);
  });
});
