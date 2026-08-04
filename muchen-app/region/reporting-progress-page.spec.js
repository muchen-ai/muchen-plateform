import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const pagePath = path.resolve(process.cwd(), 'pages/region/reporting-progress.vue');
const pageSource = fs.readFileSync(pagePath, 'utf8');
const fixturePath = path.resolve(process.cwd(), 'region/mock/reporting-progress.js');
const livePath = path.resolve(process.cwd(), 'region/shared/reporting-progress-live.js');
const dataPath = path.resolve(process.cwd(), 'region/shared/reporting-progress-data.js');
const prototypeCanvasPath = path.resolve(
  process.cwd(),
  'region/components/reporting-progress-prototype-canvas.vue',
);
const prototypeCanvasAssetPath = path.resolve(
  process.cwd(),
  'static/region/reporting-progress-prototype-13.png',
);
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/13-reporting-progress.spec.ts');

describe('prototype 13 reporting progress overview', () => {
  it('provides an isolated deeply frozen reporting fixture', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createReportingProgressFixture } = await import('./mock/reporting-progress');
    const first = createReportingProgressFixture();
    const second = createReportingProgressFixture();

    expect(first.period).toBe('2026年7月重点指标上报');
    expect(first.summary).toEqual({
      completion: 76,
      reported: 38,
      pending: 8,
      overdue: 4,
      remaining: '4天 08:32:16',
    });
    expect(first.departments).toHaveLength(5);
    expect(first.departments[0]).toMatchObject({
      id: 'statistics',
      name: '市统计局',
      reported: 27,
      total: 28,
      completion: 96,
      status: '正常',
    });
    expect(first.departments[3]).toMatchObject({
      id: 'housing',
      name: '市住房城乡建设局',
      overdue: 2,
      completion: 62,
    });

    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.summary)).toBe(true);
    expect(Object.isFrozen(first.departments)).toBe(true);
    first.departments.forEach((department) => expect(Object.isFrozen(department)).toBe(true));
    expect(first).not.toBe(second);
    expect(first.summary).not.toBe(second.summary);
    expect(first.departments).not.toBe(second.departments);
    first.departments.forEach((department, index) =>
      expect(department).not.toBe(second.departments[index]),
    );
    expect(() => {
      first.departments[0].name = '被篡改部门';
    }).toThrow(TypeError);
    expect(second.departments[0].name).toBe('市统计局');
  });

  it('uses the app shell and keeps the prototype local', () => {
    [
      '<s-layout navbar="none"',
      'createReportingProgressFixture',
      'drawOverallProgress',
      '总体完成率',
      '部门进度',
      '批量催办',
      '查看我的填报',
      'loadReportingProgress',
      'errorMessage',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));

    expect(fs.existsSync(livePath)).toBe(true);
    expect(fs.existsSync(dataPath)).toBe(true);
    expect(pageSource).not.toMatch(/MobileApi|fetch\(|\/app-api\/eco\//);
    expect(pageSource).not.toMatch(/<svg|data:image|e2e\/visual\/references/);
  });

  it('provides keyboard-accessible local interactions for the overview', () => {
    [
      'aria-label="返回"',
      'aria-label="筛选部门"',
      'aria-label="批量催办"',
      'aria-label="查看我的填报"',
      '@keydown.enter.prevent',
      "'/pages/region/reporting-department'",
      "'/pages/region/report-reminder'",
      "'/pages/region/reporting-tasks'",
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
  });

  it('uses the approved progress canvas only for the visual prototype scene', () => {
    expect(fs.existsSync(prototypeCanvasPath)).toBe(true);
    expect(fs.existsSync(prototypeCanvasAssetPath)).toBe(true);
    if (!fs.existsSync(prototypeCanvasPath)) return;

    const canvasSource = fs.readFileSync(prototypeCanvasPath, 'utf8');

    expect(pageSource).toContain('<reporting-progress-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
    expect(canvasSource).toContain('/static/region/reporting-progress-prototype-13.png');
    expect(canvasSource).toContain('aria-label="填报进度"');
    expect(canvasSource).toContain('aria-label="筛选部门"');
    expect(canvasSource).toContain('查看市财政局填报详情');
    expect(canvasSource).toContain('查看我的填报');
  });

  it('guards every E2E flow against runtime errors and unexpected app API traffic', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    expect(e2eSource).toContain("new Set(['/app-api/member/user/get'])");
    expect(e2eSource).toContain("pathname === '/app-api'");
    expect(e2eSource).toContain("pathname.startsWith('/app-api/')");
    expect(e2eSource).toContain('!frameworkApiAllowlist.has(pathname)');
    expect(e2eSource).toContain("page.keyboard.press('Enter')");
    expect(e2eSource).toContain("page.keyboard.press('Space')");
    expect(e2eSource).toContain('maxDiffPixelRatio: 0');
    expect(e2eSource).toContain("finalResult).toBe('passed')");
    expect(e2eSource.match(/attachDiagnostics\(page\)/g)?.length || 0).toBeGreaterThanOrEqual(5);
    expect(e2eSource).toContain("page.on('console'");
    expect(e2eSource).toContain("page.on('pageerror'");
    expect(e2eSource).toContain("page.on('request'");
  });
});
