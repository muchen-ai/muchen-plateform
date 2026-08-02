import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createReportSuccessFixture } from './mock/report-success';

const source = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/report-success.vue'),
  'utf8',
);
const e2eSource = fs.readFileSync(
  path.resolve(process.cwd(), 'e2e/visual/42-report-success.spec.ts'),
  'utf8',
);

describe('prototype 42 report success page', () => {
  it('renders the approved submission receipt details', () => {
    const receipt = createReportSuccessFixture();

    expect(receipt.title).toBe('提交成功');
    expect(receipt.subtitle).toBe('指标数据已进入部门审核流程');
    expect(receipt.details).toEqual([
      { label: '指标', value: '工业投资完成额' },
      { label: '统计周期', value: '2026年上半年' },
      { label: '本期数值', value: '85,640 万元' },
      { label: '同比增速', value: '8.4%' },
      { label: '数据来源', value: '工业投资统计月报' },
      { label: '来源附件', value: '工业投资统计月报.jpg' },
      { label: '提交时间', value: '2026-07-27 11:08' },
    ]);
  });

  it('renders the three-step review workflow and task-status action', () => {
    const receipt = createReportSuccessFixture();

    expect(receipt.steps).toEqual([
      {
        id: 'submitted',
        title: '数据员提交',
        note: '07-27 11:08',
        state: 'complete',
      },
      {
        id: 'review',
        title: '部门审核',
        note: '预计1个工作日',
        state: 'current',
      },
      {
        id: 'archived',
        title: '归集入库',
        note: '审核通过后自动完成',
        state: 'pending',
      },
    ]);
    ['查看任务状态', 'openTaskStatus'].forEach((fragment) => expect(source).toContain(fragment));
  });

  it('uses the exact approved success canvas only for the explicit visual scene', () => {
    expect(source).toContain("@/region/components/report-success-prototype-canvas.vue");
    expect(source).toContain('<report-success-prototype-canvas');
    expect(source).toContain('isPrototypeCanvas');
    expect(source).toContain("options?.prototypeVisual === '1'");
    expect(source).toContain("options?.prototypeScene === 'success'");

    const canvasSource = fs.readFileSync(
      path.resolve(process.cwd(), 'region/components/report-success-prototype-canvas.vue'),
      'utf8',
    );
    expect(canvasSource).toContain('report-success-prototype-42.png');
    expect(canvasSource).toContain("emit('openTaskStatus')");
    expect(canvasSource).toContain('data-key-action="report-success-task-status"');
    expect(canvasSource).toContain('aria-label="查看任务状态"');
    expect(canvasSource).toContain('@keydown.enter.prevent');
    expect(canvasSource).toContain('@keydown.space.prevent');
  });

  it('uses existing uni icons without handcrafted icon CSS', () => {
    expect(source).toContain('<uni-icons');
    expect(source).toContain('type="gear"');
    expect(source).toContain('type="checkmarkempty"');
    expect(source).toContain('type="arrowright"');
    expect(source).not.toMatch(/<(svg|path)\b/i);
    expect(source).not.toMatch(/::(before|after)/);
  });

  it('guards both visual flows against runtime errors and unexpected app API traffic', () => {
    expect(e2eSource).toContain("new Set(['/app-api/member/user/get'])");
    expect(e2eSource).toContain("pathname.startsWith('/app-api/')");
    expect(e2eSource).toContain('!frameworkApiAllowlist.has(pathname)');
    expect(e2eSource.match(/page\.on\('console'/g)).toHaveLength(2);
    expect(e2eSource.match(/page\.on\('pageerror'/g)).toHaveLength(2);
    expect(e2eSource.match(/page\.on\('request'/g)).toHaveLength(2);
    expect(e2eSource.match(/expect\(consoleErrors\)\.toEqual\(\[\]\)/g)).toHaveLength(1);
    expect(e2eSource.match(/expect\(unexpectedBackendRequests\)\.toEqual\(\[\]\)/g)).toHaveLength(
      1,
    );
  });
});
