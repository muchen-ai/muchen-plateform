import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as reporting from './mock/reporting';

const source = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/reporting-form.vue'),
  'utf8',
);

describe('prototype 36 reporting validation page', () => {
  it('returns field-level errors only for missing required reporting values', () => {
    expect(typeof reporting.getReportingValidationErrors).toBe('function');

    if (typeof reporting.getReportingValidationErrors !== 'function') return;

    expect(
      reporting.getReportingValidationErrors({
        currentValue: '   ',
        yearOnYear: '',
        period: '',
        source: '',
      }),
    ).toEqual({
      currentValue: '请输入本期数值',
      period: '请选择统计周期',
      source: '请选择数据来源',
    });
    expect(
      reporting.getReportingValidationErrors({
        currentValue: '138.6',
        yearOnYear: '',
        period: '2026年6月',
        source: '部门统计报表',
      }),
    ).toEqual({});
  });

  it('creates isolated deeply frozen reporting form fixtures', () => {
    const first = reporting.createEmptyReportingFormFixture();
    const second = reporting.createEmptyReportingFormFixture();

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
      first.task.title = '被意外改写';
    }).toThrow(TypeError);
    expect(second.task.title).toBe('工业投资完成额');
  });

  it('renders validation state without removing the approved empty scene', () => {
    [
      "prototypeScene.value === 'empty'",
      "prototypeScene.value === 'validation'",
      'reporting-form-control--invalid',
      'reporting-form-field-error',
      'validationErrors[field.key]',
      '使用已填写示例',
      '<uni-icons',
      ':focus-visible',
    ].forEach((fragment) => expect(source).toContain(fragment));

    ['reporting-form-header__back', 'reporting-form-upload', 'reporting-form-example'].forEach(
      (className) => {
        const entryMarkup = source.match(
          new RegExp(`<view[\\s\\S]*?class="${className}"[\\s\\S]*?</view>`),
        )?.[0];

        expect(entryMarkup).toContain('role="button"');
        expect(entryMarkup).toContain('tabindex="0"');
        expect(entryMarkup).toContain('@keydown.enter.prevent');
        expect(entryMarkup).toContain('@keydown.space.prevent');
      },
    );

    expect(source).not.toMatch(/\/app-api\/eco\//);
    expect(source).not.toMatch(/::(before|after)/);
    expect(source).not.toMatch(/<svg/i);
  });

  it('uses the approved validation canvas only for the explicit visual scene', () => {
    expect(source).toContain("options?.prototypeVisual === '1'");
    expect(source).toContain("options?.prototypeScene === 'validation'");
    expect(source).toContain('reporting-validation-prototype-canvas');
    expect(source).toContain('ReportingValidationPrototypeCanvas');
  });
});
