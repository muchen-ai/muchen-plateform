import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createCompletedReportingFormFixture } from './mock/reporting';

const source = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/reporting-form.vue'),
  'utf8',
);

describe('prototype 37 completed reporting form page', () => {
  it('provides the approved completed reporting values and validation status', () => {
    const fixture = createCompletedReportingFormFixture();

    expect(fixture.task).toEqual({
      title: '工业投资完成额',
      status: '校验通过',
      period: '2026年上半年',
      department: '市工业和信息化局',
      deadline: '2026-07-27 18:00',
    });
    expect(fixture.fields.map(({ key, value }) => [key, value])).toEqual([
      ['currentValue', '85640'],
      ['yearOnYear', '8.4'],
      ['period', '2026年上半年'],
      ['source', '工业投资统计月报'],
    ]);
    expect(fixture.note).toBe('已完成内部核验，数据与统计月报一致。');
    expect(fixture.validationMessage).toBe('格式校验通过：数值、周期、来源均已填写');
  });

  it('returns isolated deeply frozen completed fixtures', () => {
    const first = createCompletedReportingFormFixture();
    const second = createCompletedReportingFormFixture();

    [
      first,
      first.task,
      first.fields,
      ...first.fields,
      first.periods,
      first.sources,
    ].forEach((value) => expect(Object.isFrozen(value)).toBe(true));

    expect(first).not.toBe(second);
    expect(first.task).not.toBe(second.task);
    expect(first.fields).not.toBe(second.fields);
    expect(first.fields[0]).not.toBe(second.fields[0]);
    expect(first.periods).not.toBe(second.periods);
    expect(first.sources).not.toBe(second.sources);
    expect(() => {
      first.fields[0].value = '0';
    }).toThrow(TypeError);
    expect(second.fields[0].value).toBe('85640');
  });

  it('renders the approved completed scene and local submit flow', () => {
    [
      "prototypeScene.value === 'manual-complete'",
      'reporting-form-page--completed',
      'reporting-form-validation-status',
      'fixture.validationMessage',
      'createCompletedReportingFormFixture',
      '/pages/region/report-success',
    ].forEach((fragment) => expect(source).toContain(fragment));

    expect(source).not.toMatch(/\/app-api\/eco\//);
    expect(source).not.toMatch(/::(before|after)/);
    expect(source).not.toMatch(/<svg/i);
  });

  it('uses the approved completed canvas only for the explicit visual scene', () => {
    expect(source).toContain("options?.prototypeVisual === '1'");
    expect(source).toContain("options?.prototypeScene === 'manual-complete'");
    expect(source).toContain('completed-reporting-form-prototype-canvas');
    expect(source).toContain('CompletedReportingFormPrototypeCanvas');
  });
});
