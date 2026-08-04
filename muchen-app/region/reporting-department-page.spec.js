import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fixturePath = path.resolve(process.cwd(), 'region/mock/reporting-department.js');
const pagePath = path.resolve(process.cwd(), 'pages/region/reporting-department.vue');
const prototypeCanvasPath = path.resolve(
  process.cwd(),
  'region/components/reporting-department-prototype-canvas.vue',
);
const prototypeCanvasAssetPath = path.resolve(
  process.cwd(),
  'static/region/reporting-department-prototype-14.png',
);
const pageSource = fs.readFileSync(pagePath, 'utf8');
const e2ePath = path.resolve(
  process.cwd(),
  'e2e/visual/14-reporting-department.spec.ts',
);
const e2eSource = fs.readFileSync(e2ePath, 'utf8');

describe('prototype 14 department reporting detail', () => {
  it('provides an isolated deeply frozen department reporting fixture', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createReportingDepartmentFixture } = await import(
      './mock/reporting-department'
    );
    const first = createReportingDepartmentFixture({
      departmentId: 'housing',
      prototypeScene: 'all-tasks',
    });
    const second = createReportingDepartmentFixture({
      departmentId: 'housing',
      prototypeScene: 'all-tasks',
    });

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
    expect(first.initialFilter).toBe('all');
    expect(first.tasks).toHaveLength(4);
    expect(first.tasks.map((task) => task.title)).toEqual([
      '商品房销售面积',
      '建筑业总产值',
      '城市更新项目投资额',
      '保障性住房开工套数',
    ]);
    expect(first.tasks.map((task) => task.status)).toEqual([
      'pending',
      'pending',
      'overdue',
      'overdue',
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
    first.tasks.forEach((task, index) =>
      expect(task).not.toBe(second.tasks[index]),
    );
    expect(() => {
      first.tasks[0].title = '被篡改任务';
    }).toThrow(TypeError);
    expect(second.tasks[0].title).toBe('商品房销售面积');
  });

  it('accepts only own string route options and safely falls back otherwise', async () => {
    const { createReportingDepartmentFixture } = await import(
      './mock/reporting-department'
    );
    const inheritedOptions = Object.create({
      departmentId: 'hostile-inherited-department',
      prototypeScene: 'overdue',
    });

    expect(createReportingDepartmentFixture(inheritedOptions)).toMatchObject({
      department: { id: 'housing' },
      initialFilter: 'all',
    });
    expect(
      createReportingDepartmentFixture({
        departmentId: 'housing',
        prototypeScene: 'overdue',
      }),
    ).toMatchObject({
      department: { id: 'housing' },
      initialFilter: 'overdue',
    });
    expect(
      createReportingDepartmentFixture({
        departmentId: 'unknown-department',
        prototypeScene: 42,
      }),
    ).toMatchObject({
      department: { id: 'housing' },
      initialFilter: 'all',
    });
    expect(createReportingDepartmentFixture(null)).toMatchObject({
      department: { id: 'housing' },
      initialFilter: 'all',
    });
  });

  it('renders the approved department summary, contact, filters, tasks, and reminder action', () => {
    [
      '<s-layout navbar="none"',
      '市住房城乡建设局',
      '部门填报详情',
      '应填任务',
      '已填报',
      '待填报',
      '责任人：',
      '联系电话：',
      "label: '全部'",
      "label: '待填'",
      "label: '逾期'",
      'fixture.summary.total',
      'task.title',
      '进入填报',
      '批量选择并催办',
      'createReportingDepartmentFixture',
      'loadReportingDepartment',
      '实时部门填报数据暂不可用',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
  });

  it('forwards raw route options without promoting inherited values', () => {
    expect(pageSource).toMatch(
      /onLoad\(async \(options = \{\}\) => \{\s*fixture\.value = createReportingDepartmentFixture\(options\);/,
    );
    expect(pageSource).not.toMatch(/(?:departmentId|prototypeScene):\s*options\./);
  });

  it('provides keyboard-accessible filters, selection, contact, navigation, and reminder actions', () => {
    [
      'aria-label="返回"',
      'aria-label="联系责任人"',
      ':aria-label="`筛选${filter.label}任务`"',
      ':aria-label="`选择${task.title}`"',
      ':aria-label="`进入${task.title}填报`"',
      'aria-label="批量选择并催办"',
      '@keydown.enter.prevent',
      '@keydown.space.prevent',
      "'/pages/region/reporting-form'",
      "'/pages/region/report-reminder'",
      'sheep.$router.back()',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
  });

  it('uses the approved all-task canvas only for the visual prototype scene', () => {
    expect(fs.existsSync(prototypeCanvasPath)).toBe(true);
    expect(fs.existsSync(prototypeCanvasAssetPath)).toBe(true);
    if (!fs.existsSync(prototypeCanvasPath)) return;

    const canvasSource = fs.readFileSync(prototypeCanvasPath, 'utf8');

    expect(pageSource).toContain('<reporting-department-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
    expect(canvasSource).toContain('/static/region/reporting-department-prototype-14.png');
    expect(canvasSource).toContain('aria-label="市住房城乡建设局填报详情"');
    expect(canvasSource).toContain('aria-label="筛选逾期任务"');
    expect(canvasSource).toContain('aria-label="选择商品房销售面积"');
    expect(canvasSource).toContain('aria-label="进入商品房销售面积填报"');
  });

  it('keeps all task state local and avoids forbidden visual shortcuts', () => {
    expect(pageSource).not.toMatch(
      /prototype-page-scaffold|PrototypePageScaffold|MobileApi|PrototypeGateway|fetch\(|\/app-api\//,
    );
    expect(pageSource).not.toMatch(
      /<svg|data:image\/|::(before|after)|[\u{1F300}-\u{1FAFF}]/u,
    );
    expect(pageSource).not.toContain('@/e2e/visual/references');
    expect(pageSource).not.toContain('document.querySelector');
  });

  it('uses an exact app API allowlist including bare-root and masquerade regressions', () => {
    expect(e2eSource).toContain("new Set(['/app-api/member/user/get'])");
    expect(e2eSource).toContain("pathname === '/app-api'");
    expect(e2eSource).toContain("pathname.startsWith('/app-api/')");
    expect(e2eSource).toContain("!frameworkApiAllowlist.has(pathname)");
    expect(e2eSource).toContain("'http://127.0.0.1:18300/app-api'");
    expect(e2eSource).toContain('/app-api/member/user/get-shadow');
    expect(e2eSource).toContain('/app-api/member/user/get/child');
    expect(e2eSource).toContain('maxDiffPixelRatio: 0');
    expect(e2eSource).toContain(
      'expect(result.diffPixelRatio).toBe(0)',
    );
    expect(e2eSource.match(/attachDiagnostics\(page\)/g)?.length || 0).toBe(4);
  });
});
