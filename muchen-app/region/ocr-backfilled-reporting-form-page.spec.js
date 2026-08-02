import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  createOcrBackfilledReportingFormFixture,
  readPrototypeScene,
} from './mock/reporting';

const source = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/reporting-form.vue'),
  'utf8',
);
const fixtureSource = fs.readFileSync(
  path.resolve(process.cwd(), 'region/mock/reporting.js'),
  'utf8',
);

describe('prototype 41 OCR backfilled reporting form page', () => {
  it('provides the approved OCR backfilled values, source attachment, and validation copy', () => {
    const fixture = createOcrBackfilledReportingFormFixture();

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
    expect(fixture.recognitionMessage).toBe('以下内容由OCR识别回填，请核对后提交');
    expect(fixture.note).toBe('根据2026年上半年工业投资统计月报识别回填。');
    expect(fixture.attachment).toEqual({
      name: '工业投资统计月报.jpg',
      meta: '1.8MB · OCR原始图片',
    });
    expect(fixture.validationMessage).toBe('格式校验通过：数值、周期、来源均已填写');
  });

  it('returns isolated deeply frozen OCR backfilled fixtures', () => {
    const first = createOcrBackfilledReportingFormFixture();
    const second = createOcrBackfilledReportingFormFixture();

    [
      first,
      first.task,
      first.fields,
      ...first.fields,
      first.periods,
      first.sources,
      first.attachment,
    ].forEach((value) => expect(Object.isFrozen(value)).toBe(true));

    expect(first).not.toBe(second);
    expect(first.task).not.toBe(second.task);
    expect(first.fields).not.toBe(second.fields);
    expect(first.fields[0]).not.toBe(second.fields[0]);
    expect(first.periods).not.toBe(second.periods);
    expect(first.sources).not.toBe(second.sources);
    expect(first.attachment).not.toBe(second.attachment);
    expect(() => {
      first.attachment.name = 'changed.jpg';
    }).toThrow(TypeError);
    expect(second.attachment.name).toBe('工业投资统计月报.jpg');
  });

  it('reuses the reporting form for the local OCR scene and successful submit flow', () => {
    const inherited = Object.create({ prototypeScene: 'ocr-filled' });

    expect(readPrototypeScene(inherited)).toBe('empty');
    expect(readPrototypeScene(null)).toBe('empty');
    expect(readPrototypeScene({ prototypeScene: 41 })).toBe('empty');
    expect(readPrototypeScene({ prototypeScene: { value: 'ocr-filled' } })).toBe('empty');
    expect(readPrototypeScene({ prototypeScene: 'ocr-filled' })).toBe('ocr-filled');

    [
      "prototypeScene.value === 'ocr-filled'",
      'reporting-form-page--ocr-filled',
      'reporting-form-recognition',
      'fixture.recognitionMessage',
      'reporting-form-upload--linked',
      'fixture.attachment.name',
      'createOcrBackfilledReportingFormFixture',
      'readPrototypeScene',
      '/pages/region/report-success',
      '<style lang="scss" scoped src="./reporting-form-ocr.scss"></style>',
    ].forEach((fragment) => expect(source).toContain(fragment));

    [
      "typeof options === 'object'",
      "Object.hasOwn(options, 'prototypeScene')",
      "typeof options.prototypeScene === 'string'",
    ].forEach((fragment) => expect(fixtureSource).toContain(fragment));

    expect(source).not.toMatch(/prototypeScene\.value = options\?\.prototypeScene/);
    expect(source).not.toMatch(/\/app-api\/eco(?:\/|["'`])/);
    expect(source).not.toMatch(/::(before|after)/);
    expect(source).not.toMatch(/<svg/i);
  });

  it('uses the approved OCR backfilled canvas only for the explicit visual scene', () => {
    expect(source).toContain("options?.prototypeVisual === '1'");
    expect(source).toContain("options?.prototypeScene === 'ocr-filled'");
    expect(source).toContain('ocr-backfilled-reporting-form-prototype-canvas');
    expect(source).toContain('OcrBackfilledReportingFormPrototypeCanvas');
  });
});
