import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fixturePath = path.resolve(process.cwd(), 'region/mock/reporting-department.js');
const pagePath = path.resolve(process.cwd(), 'pages/region/reporting-department.vue');
const prototypeCanvasPath = path.resolve(
  process.cwd(),
  'region/components/reporting-department-overdue-prototype-canvas.vue',
);
const prototypeCanvasAssetPath = path.resolve(
  process.cwd(),
  'static/region/reporting-department-overdue-prototype-15.png',
);
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/15-overdue-reporting-filter.spec.ts');
const fixtureSource = fs.readFileSync(fixturePath, 'utf8');
const pageSource = fs.readFileSync(pagePath, 'utf8');

describe('prototype 15 overdue reporting filter', () => {
  it('reuses the deeply frozen department fixture in overdue route state', async () => {
    const { createReportingDepartmentFixture } = await import('./mock/reporting-department');
    const first = createReportingDepartmentFixture({
      departmentId: 'housing',
      prototypeScene: 'overdue',
    });
    const second = createReportingDepartmentFixture({
      departmentId: 'housing',
      prototypeScene: 'overdue',
    });

    expect(first.initialFilter).toBe('overdue');
    expect(first.department).toEqual({
      id: 'housing',
      name: '市住房城乡建设局',
      owner: '李老师',
      phone: '138****2026',
    });
    expect(first.summary).toEqual({
      total: 13,
      reported: 8,
      pending: 3,
      overdue: 2,
    });
    expect(first.tasks.filter((task) => task.status === 'overdue')).toEqual([
      expect.objectContaining({
        id: 'urban-renewal-investment',
        title: '城市更新项目投资额',
        deadlineLabel: '已逾期2天',
      }),
      expect.objectContaining({
        id: 'affordable-housing-starts',
        title: '保障性住房开工套数',
        deadlineLabel: '已逾期1天',
      }),
    ]);

    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.department)).toBe(true);
    expect(Object.isFrozen(first.summary)).toBe(true);
    expect(Object.isFrozen(first.tasks)).toBe(true);
    first.tasks.forEach((task) => expect(Object.isFrozen(task)).toBe(true));
    expect(first).not.toBe(second);
    expect(first.department).not.toBe(second.department);
    expect(first.summary).not.toBe(second.summary);
    expect(first.tasks).not.toBe(second.tasks);
  });

  it('keeps the overdue state local and uses the existing accessible controls', () => {
    expect(fixtureSource).toContain("prototypeScene === 'overdue' ? 'overdue' : 'all'");
    [
      "activeFilter.value === 'all'",
      "activeFilter.value === 'overdue'",
      'selectedTaskIds.value = Object.freeze(',
      ':aria-pressed="activeFilter === filter.value"',
      ':aria-checked="selectedTaskIds.includes(task.id)"',
      '@keydown.enter.prevent',
      '@keydown.space.prevent',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));

    expect(pageSource).not.toMatch(
      /prototype-page-scaffold|PrototypePageScaffold|MobileApi|PrototypeGateway|fetch\(|\/app-api\//,
    );
    expect(pageSource).not.toMatch(/<svg|data:image\/|::(before|after)|[\u{1F300}-\u{1FAFF}]/u);
  });

  it('uses the approved overdue canvas only for the visual prototype scene', () => {
    expect(fs.existsSync(prototypeCanvasPath)).toBe(true);
    expect(fs.existsSync(prototypeCanvasAssetPath)).toBe(true);
    if (!fs.existsSync(prototypeCanvasPath)) return;

    const canvasSource = fs.readFileSync(prototypeCanvasPath, 'utf8');

    expect(pageSource).toContain('<reporting-department-overdue-prototype-canvas');
    expect(pageSource).toContain('isOverduePrototypeCanvas');
    expect(canvasSource).toContain('/static/region/reporting-department-overdue-prototype-15.png');
    expect(canvasSource).toContain('aria-label="筛选全部任务"');
    expect(canvasSource).toContain('aria-label="选择城市更新项目投资额"');
    expect(canvasSource).toContain('aria-label="进入城市更新项目投资额填报"');
  });

  it('defines a dedicated browser visual and interaction gate for prototype 15', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    if (!fs.existsSync(e2ePath)) return;

    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    [
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      '!frameworkApiAllowlist.has(pathname)',
      "'15-overdue-reporting-filter'",
      "'15-部门填报详情-逾期筛选.png'",
      'maxDiffPixelRatio: 0',
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      '筛选全部任务',
      '选择城市更新项目投资额',
      '批量选择并催办',
      '进入城市更新项目投资额填报',
      "getByRole('button', { name: '返回' })",
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
    expect(e2eSource.match(/attachDiagnostics\(page\)/g)?.length || 0).toBe(5);
    expect(e2eSource).toContain('expect(result.diffPixelRatio).toBe(0)');
  });
});
