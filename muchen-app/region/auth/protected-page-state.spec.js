import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const protectedPages = [
  'pages/region/indicators',
  'pages/region/indicator-detail',
  'pages/region/alerts',
  'pages/region/alert-detail',
  'pages/region/departments',
  'pages/region/department-detail',
  'pages/region/brief',
];

describe('protected regional page state', () => {
  it('keeps every regional data route behind the application auth boundary', () => {
    const pages = JSON.parse(readSource('pages.json')).pages;
    const pagesByPath = new Map(pages.map((page) => [page.path, page]));

    protectedPages.forEach((pagePath) => {
      expect(pagesByPath.get(pagePath)?.meta?.auth, pagePath).toBe(true);
      expect(pagesByPath.get(pagePath)?.style?.navigationStyle, pagePath).toBe('custom');
    });
  });

  it('keeps fixture-only protected pages isolated from signed-out backend responses', () => {
    const fixtureOnlyPages = [
      ['pages/region/indicators.vue', 'createIndicatorsFixture'],
      ['pages/region/indicator-detail.vue', 'createIndicatorDetailFixture'],
      ['pages/region/alerts.vue', 'createAlertOverviewFixture'],
      ['pages/region/alert-detail.vue', 'createAlertDetailFixture'],
    ];

    fixtureOnlyPages.forEach(([file, fixtureFactory]) => {
      const source = readSource(file);
      expect(source, file).toContain(fixtureFactory);
      expect(source, file).not.toMatch(
        /@\/sheep\/api|MobileApi|PrototypeGateway|\bfetch\s*\(|uni\s*\.\s*request|XMLHttpRequest|WebSocket|sendBeacon|axios|\/app-api\//i,
      );
    });
  });

  it('clears mutable protected state without a login and refuses signed-out responses', () => {
    const guardedStatePages = [
      'pages/region/departments.vue',
      'pages/region/department-detail.vue',
      'pages/region/brief.vue',
    ];

    guardedStatePages.forEach((file) => {
      const source = readSource(file);
      expect(source, file).toContain('const clearProtectedData =');
      expect(source.match(/clearProtectedData\(\)/g)?.length || 0, file).toBeGreaterThanOrEqual(3);
      expect(source, file).toContain('userStore.isLogin');
      expect(source, file).not.toContain('if (!userStore.isLogin) return;');
    });

    ['pages/region/departments.vue', 'pages/region/brief.vue'].forEach((file) => {
      const source = readSource(file);
      expect(source.match(/if \(!userStore\.isLogin\)/g)?.length || 0, file).toBeGreaterThanOrEqual(
        2,
      );
      expect(source, file).toContain('isAuthorizationError');
    });
  });
});
