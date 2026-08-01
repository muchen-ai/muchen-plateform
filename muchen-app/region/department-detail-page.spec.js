import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const appRoot = process.cwd();
const fixturePath = path.resolve(appRoot, 'region/mock/department-detail.js');
const pagePath = path.resolve(appRoot, 'pages/region/department-detail.vue');
const canvasPath = path.resolve(appRoot, 'region/components/department-detail-prototype-canvas.vue');
const fixtureSource = fs.readFileSync(fixturePath, 'utf8');
const pageSource = fs.readFileSync(pagePath, 'utf8');
const canvasSource = fs.readFileSync(canvasPath, 'utf8');

describe('prototype 07 statistics department detail', () => {
  it('provides fresh deeply frozen statistics-bureau fixtures', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createStatisticsDepartmentFixture } = await import('./mock/department-detail');
    const first = createStatisticsDepartmentFixture();
    const second = createStatisticsDepartmentFixture();

    expect(first).toMatchObject({
      header: {
        title: '市统计局',
        subtitle: '责任部门数据资产画像',
        timeliness: '及时率96%',
      },
      profile: {
        name: '白银市统计局',
        responsibilityCount: 27,
        updatedAt: '2026-07-26 18:20',
      },
      summary: [
        { label: '按期更新', value: 26, note: '96.3%' },
        { label: '待核验', value: 1, note: '需在2日内完成' },
        { label: '数据质量', value: 92, note: '优秀' },
      ],
    });
    expect(first.categories).toHaveLength(4);
    expect(first.updates).toHaveLength(5);
    expect(first.contact).toEqual({
      name: '王老师',
      deadline: '省统计局发布后更新',
    });
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.categories)).toBe(true);
    expect(Object.isFrozen(first.categories[0])).toBe(true);
    expect(Object.isFrozen(first.updates)).toBe(true);
    expect(Object.isFrozen(first.updates[0])).toBe(true);
    expect(first).not.toBe(second);
    expect(first.categories).not.toBe(second.categories);
    expect(first.updates).not.toBe(second.updates);
  });

  it('renders every approved reference section with existing uni-app components', () => {
    [
      '<s-layout',
      '<uni-card',
      '<uni-list',
      '<su-progress',
      '<s-empty',
      '<uni-icons',
      'department-profile',
      'department-summary',
      'department-categories',
      'department-updates',
      'department-contact',
      'DepartmentDetailPrototypeCanvas',
      'isPrototypeCanvas',
      '市统计局',
      '子分类',
      '最近更新',
      '数据联络员',
      '责任时限',
      '@tap="goBack"',
      '@keydown.space.prevent="goBack"',
      '@tap="openCategory(item)"',
      '@keydown.enter="openCategory(item)"',
      '@tap="openUpdate(item)"',
      '@keydown.space.prevent="openUpdate(item)"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    [
      'department-detail-prototype-canvas',
      'static/region/department-detail-prototype-07.png',
      '@keydown.enter.prevent="emit(\'openCategory\', category)"',
      '@keydown.space.prevent="emit(\'openUpdate\', item)"',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
    expect(fixtureSource).toContain('Object.prototype.hasOwnProperty.call(options, key)');
    expect(pageSource).not.toMatch(/@keyup\.(enter|space)/);
  });

  it('reads only bounded own route strings and safely decodes malformed ids', async () => {
    const { readBoundedOwnString, safeDecodeRouteId } = await import(
      './mock/department-detail'
    );
    const inheritedOptions = Object.create({ id: 'inherited-id' });

    expect(readBoundedOwnString(inheritedOptions, 'id', 'fallback')).toBe('fallback');
    expect(readBoundedOwnString({ id: 42 }, 'id', 'fallback')).toBe('fallback');
    expect(readBoundedOwnString({ id: 'x'.repeat(129) }, 'id', 'fallback')).toBe(
      'fallback',
    );
    expect(readBoundedOwnString({ id: 'demo-statistics' }, 'id', 'fallback')).toBe(
      'demo-statistics',
    );
    expect(safeDecodeRouteId('%E0%A4%A')).toBe('demo-statistics');
    expect(safeDecodeRouteId(encodeURIComponent('市统计局'))).toBe('市统计局');
  });

  it('keeps the approved canvas local and avoids external visual dependencies', () => {
    expect(pageSource.split(/\r?\n/).length).toBeLessThanOrEqual(800);
    expect(pageSource).toContain('prototypeScene.value = readBoundedOwnString(');
    expect(pageSource).toContain("showAuthModal('accountLogin')");
    expect(pageSource).toContain('userStore.isLogin');
    expect(pageSource).not.toMatch(/MobileApi|fetch\(|\/app-api\//);
    expect(canvasSource).not.toMatch(/<svg|data:image\/|e2e\/visual\/references/);
    expect(pageSource).not.toMatch(/😀|😃|😄|😁|🤖|✨|⭐/u);
    expect(pageSource).not.toMatch(/e2e\/visual\/references|prototype-page-scaffold/);
  });

  it('preserves the scaffold detail-page contracts without a business request', () => {
    [
      ':tabbar="detailTabbar"',
      'const clearProtectedData =',
      "showAuthModal('accountLogin')",
      'resolveDepartmentDetail',
      "id.value.startsWith('demo-')",
      'isAuthorizationError',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
    expect(pageSource.match(/clearProtectedData\(\)/g)?.length || 0).toBeGreaterThanOrEqual(3);
  });
});
