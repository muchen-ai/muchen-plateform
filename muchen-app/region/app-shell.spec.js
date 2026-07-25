import fs from 'node:fs';
import path from 'node:path';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';

const root = process.cwd();

const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('regional application shell', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('uses a local regional product configuration with five scaffold tabbar items', async () => {
    const { createRegionalAppConfig, createRegionalTemplate } = await import(
      './shared/app-config.js'
    );

    expect(createRegionalAppConfig()).toMatchObject({
      name: '区域智能问数',
      share: { title: '区域智能问数' },
    });
    expect(createRegionalTemplate().basic.tabbar.items).toEqual([
      expect.objectContaining({ text: '总览', url: '/pages/index/index' }),
      expect.objectContaining({ text: '指标', url: '/pages/region/indicators' }),
      expect.objectContaining({ text: '预警', url: '/pages/region/alerts' }),
      expect.objectContaining({ text: '专题', url: '/pages/region/departments', icon: 'map' }),
      expect.objectContaining({ text: '我的', url: '/pages/index/user' }),
    ]);
  });

  it('initializes from local configuration without the removed Spring config or decoration APIs', () => {
    const source = readSource('sheep/store/app.js');

    expect(source).toContain("from '@/region/shared/app-config'");
    expect(source).not.toContain('@/sheep/api/app/config');
    expect(source).not.toContain('@/sheep/api/app/decorate');
    expect(source).not.toContain('/app/config');
    expect(source).not.toContain('/app/decorate');
  });

  it('registers every protected regional route and keeps the original scaffold shell', () => {
    const pages = JSON.parse(readSource('pages.json'));
    const pagesByPath = new Map(pages.pages.map((page) => [page.path, page]));
    const protectedPaths = [
      'pages/index/index',
      'pages/region/indicators',
      'pages/region/alerts',
      'pages/region/departments',
      'pages/index/user',
      'pages/region/indicator-detail',
      'pages/region/alert-detail',
      'pages/region/department-detail',
      'pages/region/brief',
    ];

    expect(protectedPaths.every((pagePath) => pagesByPath.get(pagePath)?.meta?.auth === true)).toBe(
      true,
    );
    expect(
      protectedPaths.every(
        (pagePath) => pagesByPath.get(pagePath)?.style?.navigationStyle === 'custom',
      ),
    ).toBe(true);
    expect(pagesByPath.has('pages/region/login')).toBe(false);
    expect(pagesByPath.has('pages/region/assistant')).toBe(false);
    expect(pagesByPath.has('pages/region/profile')).toBe(false);
    expect(readSource('App.vue')).toContain('MuchenInit');
    expect(readSource('pages/index/index.vue')).toContain('<s-layout');
  });

  it('renders configured icons through the existing s-tabbar and has no custom replacement', () => {
    const source = readSource('sheep/components/s-tabbar/s-tabbar.vue');

    expect(source).toContain('<su-tabbar');
    expect(source).toContain('<uni-icons');
    expect(source).not.toMatch(/<u-[a-z]/);
    expect(fs.existsSync(path.join(root, 'region/components/RegionalTabbar.vue'))).toBe(false);
  });

  it('does not add umicro uView, a second session key, or legacy regional tokens', () => {
    const packageJson = readSource('package.json');
    const ownedSources = [
      'App.vue',
      'pages.json',
      'sheep/store/app.js',
      'sheep/components/s-tabbar/s-tabbar.vue',
    ]
      .map(readSource)
      .join('\n');

    expect(packageJson).not.toContain('umicro/uView');
    expect(packageJson).not.toContain('uview-ui');
    expect(ownedSources).not.toContain('regional-token');
    expect(ownedSources).not.toContain('region-token');
  });

  it('implements regional pages with scaffold components instead of a second UI system', () => {
    const requiredPages = [
      ['pages/index/index.vue', ['<s-layout', '<s-block', '<s-menu-grid', '<uni-card']],
      ['pages/region/indicators.vue', ['<s-layout', '<su-tabs', '<uni-card', '<s-empty']],
      ['pages/region/alerts.vue', ['<s-layout', '<su-tabs', '<uni-card', '<s-empty']],
      ['pages/region/departments.vue', ['<s-layout', '<s-menu-grid', '<s-empty']],
      ['pages/region/indicator-detail.vue', ['<s-layout', '<uni-card', '<s-empty']],
      ['pages/region/alert-detail.vue', ['<s-layout', '<uni-card', '<s-empty']],
      ['pages/region/department-detail.vue', ['<s-layout', '<uni-card', '<s-empty']],
      ['pages/region/brief.vue', ['<s-layout', '<uni-card', '<s-empty']],
      ['pages/index/user.vue', ['<s-layout', 'tabbar="/pages/index/user"']],
    ];

    requiredPages.forEach(([file, expectedFragments]) => {
      expect(fs.existsSync(path.join(root, file)), `${file} should exist`).toBe(true);
      const source = readSource(file);
      expectedFragments.forEach((fragment) => {
        expect(source, `${file} should contain ${fragment}`).toContain(fragment);
      });
      expect(source, `${file} should not use raw uView components`).not.toMatch(/<u-[a-z]/);
      expect(source, `${file} should not mention disabled AI integrations`).not.toMatch(
        /Langflow|MCP|Text2SQL/,
      );
    });
  });
});

describe('shared regional period store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('defaults to 2026-06 and replaces state without mutating the input snapshot', async () => {
    const { replacePeriodValue } = await import('@/region/shared/period.js');
    const useRegionStore = (await import('@/sheep/store/region.js')).default;
    const before = Object.freeze({ periodValue: '2026-06' });

    expect(replacePeriodValue(before, '2026-07')).toEqual({ periodValue: '2026-07' });
    expect(before).toEqual({ periodValue: '2026-06' });

    const store = useRegionStore();
    expect(store.periodValue).toBe('2026-06');
    store.setPeriodValue('2026-07');
    expect(store.periodValue).toBe('2026-07');
  });
});
