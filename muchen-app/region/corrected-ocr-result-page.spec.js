import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const source = fs.readFileSync(path.resolve(process.cwd(), 'pages/region/ocr-review.vue'), 'utf8');
const fixturePath = path.resolve(process.cwd(), 'region/mock/ocr-review.js');

describe('prototype 40 corrected OCR result page', () => {
  it('provides an isolated immutable corrected OCR fixture', async () => {
    const { createCorrectedOcrReviewFixture } = await import('./mock/ocr-review');
    const first = createCorrectedOcrReviewFixture();
    const second = createCorrectedOcrReviewFixture();

    expect(first.summary).toEqual({
      recognizedCount: 4,
      overallConfidence: 99,
      lowConfidenceCount: 0,
      correctionStatus: '人工校验完成',
    });
    expect(first.fields.find((field) => field.key === 'yearOnYear')).toMatchObject({
      value: '8.4%',
      confidence: 76,
      lowConfidence: false,
      manuallyConfirmed: true,
    });
    expect(first.fields.filter((field) => field.lowConfidence)).toEqual([]);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.summary)).toBe(true);
    expect(Object.isFrozen(first.fields)).toBe(true);
    expect(Object.isFrozen(first.fields[2])).toBe(true);
    expect(Object.isFrozen(first.overlays)).toBe(true);
    expect(Object.isFrozen(first.overlays[0])).toBe(true);
    expect(first).not.toBe(second);
  });

  it('renders the corrected scene and keeps its state transition local', () => {
    [
      "prototypeScene === 'corrected'",
      'createCorrectedOcrReviewFixture',
      '已校验',
      '人工校验完成',
      '已人工确认',
      '低置信度字段已人工确认，整体校验通过',
      '确认并回填',
      'confirmAndBackfill',
      '/static/regional/ocr-demo-report.png',
      'ocr-review-document__overlay',
    ].forEach((fragment) => expect(source).toContain(fragment));

    expect(source).toMatch(/confirmFields[\s\S]*prototypeScene\.value = 'corrected'/);
    expect(source).not.toMatch(/\/app-api\//);
    expect(source).not.toMatch(/<svg|data:image\/svg/);
    expect(source).not.toMatch(/::(before|after)/);
  });
});
