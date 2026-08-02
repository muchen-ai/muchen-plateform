import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as reporting from './mock/reporting';
import { createEmptyReportingFormFixture } from './mock/reporting';

const source = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/reporting-form.vue'),
  'utf8',
);

describe('prototype 35 empty reporting form page', () => {
  it('provides the approved task metadata and four empty reporting fields', () => {
    const fixture = createEmptyReportingFormFixture();

    expect(fixture.task).toEqual({
      title: '工业投资完成额',
      status: '待填报',
      department: '市工业和信息化局',
      deadline: '2026-07-27 18:00',
    });
    expect(fixture.fields.map((field) => field.label)).toEqual([
      '本期数值',
      '同比增速',
      '统计周期',
      '数据来源',
    ]);
    expect(fixture.fields.every((field) => field.value === '')).toBe(true);
    expect(fixture.periods).toEqual(['2026年6月', '2026年5月']);
    expect(fixture.sources).toEqual(['部门统计报表', '业务系统']);
  });

  it('returns isolated deeply immutable fixture copies', () => {
    const first = createEmptyReportingFormFixture();
    const second = createEmptyReportingFormFixture();

    expect(() => {
      first.fields[0] = { ...first.fields[0], value: '100' };
    }).toThrow(TypeError);
    expect(() => first.periods.push('2026年4月')).toThrow(TypeError);

    expect(first.fields[0].value).toBe('');
    expect(second.fields[0].value).toBe('');
    expect(second.periods).toEqual(['2026年6月', '2026年5月']);
  });

  it('renders the complete empty form using bundled controls and icons', () => {
    [
      '指标填报',
      '本期数据',
      '补充说明',
      '上传来源附件',
      '保存草稿',
      '拍照智能填报',
      '提交审核',
      '<uni-icons',
      '<picker',
      '<input',
      '<textarea',
      "prototypeScene.value === 'empty'",
    ].forEach((fragment) => expect(source).toContain(fragment));

    expect(source).not.toContain('prototype-page-scaffold');
    expect(source).not.toMatch(/\/app-api\/eco\//);
    expect(source).not.toMatch(/::(before|after)/);
  });

  it('uses the approved canvas only for the explicitly requested visual scene', () => {
    expect(source).toContain("options?.prototypeVisual === '1'");
    expect(source).toContain("options?.prototypeScene === 'empty'");
    expect(source).toContain('empty-reporting-form-prototype-canvas');
    expect(source).toContain('EmptyReportingFormPrototypeCanvas');
  });

  it('distinguishes missing required values from a complete demo submission', () => {
    expect(typeof reporting.getReportingSubmissionFeedback).toBe('function');

    if (typeof reporting.getReportingSubmissionFeedback !== 'function') return;

    expect(
      reporting.getReportingSubmissionFeedback({
        currentValue: '',
        period: '',
        source: '',
      }),
    ).toBe('请先完成必填项');
    expect(
      reporting.getReportingSubmissionFeedback({
        currentValue: '138.6',
        period: '2026年6月',
        source: '部门统计报表',
      }),
    ).toBe('演示环境暂未接入正式提交');
  });
});
