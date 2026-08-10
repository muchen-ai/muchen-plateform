import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');

describe('regional bottom navigation', () => {
  it('uses the home navigation shell on every primary regional page', () => {
    const componentPath = path.join(root, 'region/components/region-tabbar.vue');

    expect(fs.existsSync(componentPath)).toBe(true);

    const componentSource = readSource('region/components/region-tabbar.vue');
    expect(componentSource).toContain("import { REGION_TABBAR_ITEMS } from '@/region/shared/app-config'");
    expect(componentSource).toContain('activePath');
    expect(componentSource).toContain('min-height: 58px');
    expect(componentSource).toContain('size="21"');

    [
      [
        'pages/index/index.vue',
        '<region-tabbar v-if="!isPrototypeVisual" active-path="/pages/index/index" />',
      ],
      [
        'pages/region/ai-assistant.vue',
        '<region-tabbar v-if="!isPrototypeCanvas" active-path="/pages/region/ai-assistant" />',
      ],
      ['pages/index/user.vue', '<region-tabbar v-if="!isPrototypeCanvas" active-path="/pages/index/user" />'],
    ].forEach(([file, expectedMarkup]) => {
      const source = readSource(file);
      expect(source).toContain(':tabbar="\'\'"');
      expect(source).toContain(expectedMarkup);
      expect(source).toContain("import RegionTabbar from '@/region/components/region-tabbar.vue'");
    });

    expect(readSource('pages/index/index.vue')).toContain('let isPrototypeVisual = false;');
  });
});
