import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const pageSource = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/reporting-tasks.vue'),
  'utf8',
);
const e2eSource = fs.readFileSync(
  path.resolve(process.cwd(), 'e2e/visual/43-submitted-task-list.spec.ts'),
  'utf8',
);
const fixturePath = path.resolve(process.cwd(), 'region/mock/submitted-tasks.js');
const canvasPath = path.resolve(
  process.cwd(),
  'region/components/submitted-task-list-prototype-canvas.vue',
);

describe('prototype 43 submitted task list', () => {
  it('provides the immutable post-submission task state from a dedicated fixture', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    if (!fs.existsSync(fixturePath)) return;

    const { createSubmittedTaskListFixture } = await import('./mock/submitted-tasks');
    const first = createSubmittedTaskListFixture();
    const second = createSubmittedTaskListFixture();

    expect(first.counts).toEqual({ pending: 2, review: 3, completed: 12 });
    expect(first.tasks.filter((task) => task.status === 'review')).toHaveLength(3);
    expect(first.tasks.filter((task) => task.status === 'completed')).toHaveLength(12);
    expect(first.tasks[0]).toMatchObject({
      title: '工业投资完成额',
      status: 'review',
      reviewStatus: '部门审核中',
      period: '2026年上半年',
      submittedAt: '07-27 11:08',
      detailScene: 'empty',
    });

    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.tasks)).toBe(true);
    expect(Object.isFrozen(first.counts)).toBe(true);
    first.tasks.forEach((task) => expect(Object.isFrozen(task)).toBe(true));
    expect(first).not.toBe(second);
    expect(first.tasks).not.toBe(second.tasks);
    expect(first.counts).not.toBe(second.counts);
    first.tasks.forEach((task, index) => expect(task).not.toBe(second.tasks[index]));
    expect(() => {
      first.tasks[0].title = '被篡改的任务';
    }).toThrow(TypeError);
    expect(second.tasks[0].title).toBe('工业投资完成额');
    expect(second.tasks.filter((task) => task.status === 'completed')).toHaveLength(12);
  });

  it('guards all three E2E flows against runtime errors and unexpected app API traffic', () => {
    expect(e2eSource).toContain("new Set(['/app-api/member/user/get'])");
    expect(e2eSource).toContain("pathname.startsWith('/app-api/')");
    expect(e2eSource).toContain('!frameworkApiAllowlist.has(pathname)');
    expect(e2eSource.match(/page\.on\('console'/g)).toHaveLength(3);
    expect(e2eSource.match(/page\.on\('pageerror'/g)).toHaveLength(3);
    expect(e2eSource.match(/page\.on\('request'/g)).toHaveLength(3);
    expect(e2eSource.match(/expect\(consoleErrors\)\.toEqual\(\[\]\)/g)).toHaveLength(2);
    expect(e2eSource.match(/expect\(unexpectedBackendRequests\)\.toEqual\(\[\]\)/g)).toHaveLength(
      2,
    );
  });

  it('renders the synchronized notice only for the submitted scene', () => {
    [
      'createSubmittedTaskListFixture',
      'isSubmittedScene',
      '提交后任务状态已同步',
      '“工业投资完成额”已提交，待填报从3项变为2项，待审核增至3项。',
      'reporting-submitted-notice',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
  });

  it('keeps the submitted scene local and free from backend requests', () => {
    expect(pageSource).not.toMatch(/MobileApi|fetch\(|\/app-api\/eco\//);
  });

  it('opens review cards in an explicit existing reporting detail scene', () => {
    [
      '@tap="openTaskDetail(task)"',
      "task.status === 'review'",
      "prototypeScene: task.detailScene || 'empty'",
      "'/pages/region/reporting-form'",
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
  });

  it('falls back to pending tasks for an unknown prototype scene', () => {
    expect(pageSource).toContain('supportedPrototypeScenes');
    expect(pageSource).toContain('supportedPrototypeScenes.includes(requestedScene)');
    expect(pageSource).toContain("? requestedScene : 'pending'");
  });

  it('uses the approved static canvas only for the visual submitted-task scene', () => {
    expect(fs.existsSync(canvasPath)).toBe(true);
    if (!fs.existsSync(canvasPath)) return;

    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    expect(pageSource).toContain('SubmittedTaskListPrototypeCanvas');
    expect(pageSource).toContain(
      "options?.prototypeVisual === '1' && options?.prototypeScene === 'submitted'",
    );
    expect(pageSource).toContain('v-else-if="isSubmittedPrototypeCanvas"');
    expect(canvasSource).toContain("taskId: 'task-2026-06-statistics'");
    expect(canvasSource).toContain("taskId: 'task-2026-06-industry-growth'");
    expect(canvasSource).toContain("taskId: 'task-2026-06-market-entities'");
    expect(canvasSource).toContain('switchDynamic');
  });
});
