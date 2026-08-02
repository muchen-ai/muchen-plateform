import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';

const source = fs.readFileSync(path.resolve(process.cwd(), 'pages/region/ocr-review.vue'), 'utf8');
const fixturePath = path.resolve(process.cwd(), 'region/mock/ocr-review.js');
const reportImagePath = path.resolve(process.cwd(), 'static/regional/ocr-demo-report.png');
const reviewCanvasPath = path.resolve(
  process.cwd(),
  'region/components/ocr-review-prototype-canvas.vue',
);
const reviewCanvasImagePath = path.resolve(
  process.cwd(),
  'static/region/ocr-review-prototype-39.png',
);
const correctedCanvasPath = path.resolve(
  process.cwd(),
  'region/components/corrected-ocr-review-prototype-canvas.vue',
);
const correctedCanvasImagePath = path.resolve(
  process.cwd(),
  'static/region/ocr-review-prototype-40.png',
);

describe('prototype 39 OCR review page', () => {
  it('uses the approved static review canvas only for its explicit visual scene', () => {
    expect(source).toContain("options?.prototypeVisual === '1'");
    expect(source).toContain("options?.prototypeScene === 'review'");
    expect(source).toContain('<ocr-review-prototype-canvas');
    expect(fs.existsSync(reviewCanvasPath)).toBe(true);
    expect(fs.existsSync(reviewCanvasImagePath)).toBe(true);

    const reviewCanvas = fs.readFileSync(reviewCanvasPath, 'utf8');
    expect(reviewCanvas).toContain('role="button"');
    expect(reviewCanvas).toContain('tabindex="0"');
    expect(reviewCanvas).toContain('@keydown.enter.prevent');
    expect(reviewCanvas).toContain('@keydown.space.prevent');
    expect(reviewCanvas).toContain('aria-hidden="true"');
  });

  it('keeps dynamic OCR controls keyboard reachable after leaving the visual canvas', () => {
    [
      'ocr-review-header__back',
      'ocr-review-field__edit',
      'ocr-review-action--retake',
      'ocr-review-action--confirm',
    ].forEach((control) => {
      const controlStart = source.indexOf(control);
      expect(controlStart).toBeGreaterThan(-1);
      const controlTemplate = source.slice(controlStart, controlStart + 500);
      expect(controlTemplate).toContain('tabindex="0"');
      expect(controlTemplate).toContain('@keydown.enter.prevent');
      expect(controlTemplate).toContain('@keydown.space.prevent');
    });
  });

  it('uses the approved corrected canvas only for its explicit visual scene', () => {
    expect(source).toContain("options?.prototypeScene === 'corrected'");
    expect(source).toContain('<corrected-ocr-review-prototype-canvas');
    expect(fs.existsSync(correctedCanvasPath)).toBe(true);
    expect(fs.existsSync(correctedCanvasImagePath)).toBe(true);

    const correctedCanvas = fs.readFileSync(correctedCanvasPath, 'utf8');
    expect(correctedCanvas).toContain('role="button"');
    expect(correctedCanvas).toContain('tabindex="0"');
    expect(correctedCanvas).toContain('@keydown.enter.prevent');
    expect(correctedCanvas).toContain('@keydown.space.prevent');
    expect(correctedCanvas).toContain('aria-hidden="true"');
  });

  it('provides four isolated OCR fields and one low-confidence result', async () => {
    expect(fs.existsSync(fixturePath)).toBe(true);
    const { createOcrReviewFixture } = await import('./mock/ocr-review');
    const first = createOcrReviewFixture();
    const second = createOcrReviewFixture();

    expect(first.summary).toEqual({
      recognizedCount: 4,
      overallConfidence: 94,
      lowConfidenceCount: 1,
    });
    expect(
      first.fields.map(({ label, value, confidence }) => ({
        label,
        value,
        confidence,
      })),
    ).toEqual([
      { label: '指标名称', value: '工业投资完成额', confidence: 99 },
      { label: '本期数值', value: '85640 万元', confidence: 98 },
      { label: '同比增速', value: '8.4%', confidence: 76 },
      { label: '统计周期', value: '2026年上半年', confidence: 97 },
    ]);
    expect(first.fields.filter((field) => field.lowConfidence).map((field) => field.key)).toEqual([
      'yearOnYear',
    ]);
    expect(first.overlays).toEqual([
      {
        key: 'matched-row',
        label: '匹配第3行：工业投资完成额',
        left: 14.2,
        top: 40.8,
        width: 71.6,
        height: 7.1,
      },
    ]);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(first.summary)).toBe(true);
    expect(Object.isFrozen(first.fields)).toBe(true);
    expect(Object.isFrozen(first.fields[0])).toBe(true);
    expect(Object.isFrozen(first.overlays)).toBe(true);
    expect(Object.isFrozen(first.overlays[0])).toBe(true);
    expect(first).not.toBe(second);
  });

  it('renders review content and OCR overlays above a UI-free report image', () => {
    [
      '识别校对',
      '核对后回填正式表单',
      '需核对1项',
      '已识别4个字段',
      '1项低置信度',
      '“同比增速”识别置信度较低，请对照原图核验。',
      '重新拍摄',
      '人工确认字段',
      '<uni-icons',
      '<input',
      "prototypeScene === 'review'",
      'v-for="overlay in fixture.overlays"',
      'ocr-review-document__overlay',
      'ocr-review-document__overlay-label',
    ].forEach((fragment) => expect(source).toContain(fragment));

    const reportImage = PNG.sync.read(fs.readFileSync(reportImagePath));
    let cyanUiPixelCount = 0;
    let cyanOverlayEdgePixelCount = 0;
    for (let index = 0; index < reportImage.data.length; index += 4) {
      const red = reportImage.data[index];
      const green = reportImage.data[index + 1];
      const blue = reportImage.data[index + 2];
      const alpha = reportImage.data[index + 3];
      if (alpha > 0 && red < 130 && green > 150 && blue > 170 && blue - red > 70) {
        cyanUiPixelCount += 1;
      }
    }

    for (let y = 210; y <= 270; y += 1) {
      for (let x = 100; x <= 700; x += 1) {
        const isOverlayEdge = y < 230 || y > 250 || x < 125 || x > 675;
        if (!isOverlayEdge) continue;

        const index = (y * reportImage.width + x) * 4;
        const red = reportImage.data[index];
        const green = reportImage.data[index + 1];
        const blue = reportImage.data[index + 2];
        if (red < 150 && green > 140 && blue > 160 && blue - red > 45 && green - red > 30) {
          cyanOverlayEdgePixelCount += 1;
        }
      }
    }

    expect([reportImage.width, reportImage.height]).toEqual([801, 544]);
    expect(cyanUiPixelCount).toBeLessThan(100);
    expect(cyanOverlayEdgePixelCount).toBe(0);
    expect(source).not.toContain('prototype-page-scaffold');
    expect(source).not.toMatch(/\/app-api\//);
    expect(source).not.toMatch(/::(before|after)/);
    expect(source).not.toMatch(/<svg|data:image\/svg/);
    expect(source).not.toContain('document.querySelector');
  });
});
