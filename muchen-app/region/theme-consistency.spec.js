import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const appRoot = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(appRoot, file), 'utf8');

describe('区域智能问数主页面色板', () => {
  it('提供与首页一致的共享色板', () => {
    const palette = read('region/shared/palette.scss');

    expect(palette).toContain('$region-canvas: #f5f8fc;');
    expect(palette).toContain('$region-primary: #1769e8;');
    expect(palette).toContain('$region-title: #102b4d;');
    expect(palette).toContain('$region-muted: #7b8798;');
    expect(palette).toContain('$region-border: #dde5f1;');
    expect(palette).toContain('$region-tint: #eaf4ff;');
    expect(palette).toContain('$region-success: #2fae8f;');
    expect(palette).toContain('$region-warning: #f08a45;');
    expect(palette).toContain('$region-danger: #e15b64;');
  });

  it.each([
    'pages/region/alerts.vue',
    'pages/region/ai-assistant.vue',
    'pages/index/user.vue',
    'pages/region/departments.vue',
    'pages/region/indicators.vue',
  ])('%s 使用共享色板', (file) => {
    expect(read(file)).toContain("@import '@/region/shared/palette.scss';");
  });

  it('移除 AI 问数与我的页面的大面积旧深蓝背景', () => {
    expect(read('pages/region/ai-assistant.vue')).not.toContain(
      'linear-gradient(132deg, #020a39 0%, #0a236e 53%, #173789 100%)',
    );
    expect(read('pages/index/user.vue')).not.toContain(
      'linear-gradient(122deg, #020a39 0%, #061753 49%, #293a6b 100%)',
    );
  });

  it('部门专题使用浅色顶栏，预警页不再整体压暗', () => {
    expect(read('pages/region/departments.vue')).toContain('tone="light"');
    expect(read('region/components/region-topbar.vue')).toContain("default: 'dark'");
    expect(read('region/components/region-topbar.vue')).toContain('is-light');
    expect(read('pages/region/alerts.vue')).not.toContain(
      'filter: contrast(0.95) saturate(0.76) brightness(1.01);',
    );
  });
});
