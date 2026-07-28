import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const readSource = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const manifest = JSON.parse(readSource('e2e/visual/prototype-manifest.json'));

describe('43-page prototype shell', () => {
  it('registers every prototype route as an authenticated custom-navigation page', () => {
    const pages = JSON.parse(readSource('pages.json')).pages;
    const pagesByPath = new Map(pages.map((page) => [`/${page.path}`, page]));
    const prototypeRoutes = [...new Set(manifest.map((item) => item.route))];

    prototypeRoutes.forEach((route) => {
      expect(pagesByPath.has(route), `${route} should be registered`).toBe(true);
      expect(pagesByPath.get(route)?.style?.navigationStyle).toBe('custom');
      expect(pagesByPath.get(route)?.meta?.auth).toBe(true);
      expect(
        fs.existsSync(path.join(root, `${route.slice(1)}.vue`)),
        `${route}.vue should exist`,
      ).toBe(true);
    });
  });

  it('provides only the repeated visual primitives required by the prototype set', () => {
    const requirements = {
      'region/components/prototype-section-card.vue': [
        'prototype-section-card',
        '<slot name="title"',
        '<slot />',
      ],
      'region/components/prototype-filter-tabs.vue': [
        'prototype-filter-tabs',
        'modelValue',
        "emit('update:modelValue'",
      ],
      'region/components/prototype-status-tag.vue': [
        'prototype-status-tag',
        'statusTone',
        'label',
      ],
      'region/components/prototype-page-scaffold.vue': [
        '<s-layout',
        '<region-detail-topbar',
        'prototype-page-scaffold',
      ],
    };

    Object.entries(requirements).forEach(([file, fragments]) => {
      expect(fs.existsSync(path.join(root, file)), `${file} should exist`).toBe(true);
      const source = readSource(file);
      fragments.forEach((fragment) => expect(source).toContain(fragment));
      expect(source).not.toMatch(/<u-[a-z]/);
    });
  });

  it('keeps shared colors and measurements in one prototype token layer', () => {
    const source = readSource('region/shared/page.scss');

    [
      '--prototype-canvas-width',
      '--prototype-brand-navy',
      '--prototype-primary-blue',
      '--prototype-page-background',
      '--prototype-card-radius',
      '--prototype-card-shadow',
      '--prototype-safe-bottom',
    ].forEach((token) => expect(source).toContain(token));
  });

  it('keeps the existing scaffold tabbar instead of adding a custom navigation system', () => {
    const source = readSource('sheep/components/s-tabbar/s-tabbar.vue');

    expect(source).toContain('<su-tabbar');
    expect(source).toContain('<su-tabbar-item');
    expect(source).not.toMatch(/prototype-tabbar|regional-tabbar|<u-[a-z]/);
    expect(fs.existsSync(path.join(root, 'region/components/prototype-tabbar.vue'))).toBe(false);
  });
});
