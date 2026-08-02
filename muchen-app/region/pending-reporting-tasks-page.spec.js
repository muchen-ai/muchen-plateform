import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createReportingFixture } from './mock/reporting';

const source = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/reporting-tasks.vue'),
  'utf8',
);
const canvasSource = fs.readFileSync(
  path.resolve(process.cwd(), 'region/components/pending-reporting-tasks-prototype-canvas.vue'),
  'utf8',
);

describe('prototype 33 pending reporting tasks page', () => {
  it('provides the three pending tasks shown by the reference', () => {
    const pending = createReportingFixture().tasks.filter((task) => task.status === 'pending');

    expect(pending).toHaveLength(3);
    expect(pending.map((task) => task.title)).toEqual([
      '工业投资完成额',
      '一般公共预算收入',
      '省列重大项目完成投资',
    ]);
    expect(pending.map((task) => task.period)).toEqual([
      '2026年上半年',
      '2026年6月',
      '2026年6月',
    ]);
  });

  it('renders the approved pending tabs and task-card structure', () => {
    [
      '我的填报',
      '当前账号的指标填报任务',
      '待填报',
      '待审核',
      '已完成',
      'reporting-task-card',
      '进入填报',
      'openReportingForm',
    ].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('routes into the reporting form and never uses the placeholder', () => {
    expect(source).toContain('/pages/region/reporting-form');
    expect(source).not.toMatch(
      /prototype-page-scaffold|PrototypePageScaffold|MobileApi|fetch\(/,
    );
  });

  it('uses the approved static canvas only for the visual pending-task scene', () => {
    expect(source).toContain('PendingReportingTasksPrototypeCanvas');
    expect(source).toContain("options?.prototypeVisual === '1' && options?.prototypeScene === 'pending'");
    expect(source).toContain('v-if="isPendingPrototypeCanvas"');
    expect(source).toContain('v-else class="reporting-tasks-page"');
    expect(canvasSource).toContain("taskId: 'task-2026-06-statistics'");
    expect(canvasSource).toContain("taskId: 'task-2026-06-budget'");
    expect(canvasSource).toContain("taskId: 'task-2026-06-major-project'");
  });
});
