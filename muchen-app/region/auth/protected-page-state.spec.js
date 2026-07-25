import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('protected regional page state', () => {
  it('clears protected data without a login and refuses signed-out responses', () => {
    const protectedPages = [
      'pages/region/indicators.vue',
      'pages/region/indicator-detail.vue',
      'pages/region/alerts.vue',
      'pages/region/alert-detail.vue',
      'pages/region/departments.vue',
      'pages/region/department-detail.vue',
      'pages/region/brief.vue',
    ];

    protectedPages.forEach((file) => {
      const source = readSource(file);
      expect(source, file).toContain('const clearProtectedData =');
      expect(source.match(/clearProtectedData\(\)/g)?.length || 0, file).toBeGreaterThanOrEqual(3);
      expect(source, file).not.toContain('if (!userStore.isLogin) return;');
    });
  });
});
