import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const pageSource = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/ocr-camera.vue'),
  'utf8',
);

const loadCaptureMock = async () => {
  try {
    return await import('./mock/ocr-capture.js');
  } catch {
    return null;
  }
};

describe('prototype 38 OCR capture page', () => {
  it('provides isolated local capture fixtures and immutable state transitions', async () => {
    const captureMock = await loadCaptureMock();

    expect(captureMock, 'OCR capture mock module should exist').not.toBeNull();
    if (!captureMock) return;

    const first = captureMock.createOcrCaptureFixture();
    const second = captureMock.createOcrCaptureFixture();

    expect(first).toEqual({
      title: '拍照智能填报',
      guide: '请将统计报表完整置于框内',
      aiHint: 'AI将识别指标名称、数值、同比和统计周期',
      privacyHint: '图片仅用于本次数据识别，不会用于模型训练',
      flashEnabled: false,
      automaticCapture: true,
    });
    expect(Object.isFrozen(first)).toBe(true);

    const flashEnabled = captureMock.toggleOcrFlash(first);
    const manualCapture = captureMock.toggleAutomaticCapture(first);

    expect(flashEnabled).toEqual({ ...first, flashEnabled: true });
    expect(manualCapture).toEqual({ ...first, automaticCapture: false });
    expect(Object.isFrozen(flashEnabled)).toBe(true);
    expect(Object.isFrozen(manualCapture)).toBe(true);
    expect(first).toEqual(second);
    expect(flashEnabled).not.toBe(first);
    expect(manualCapture).not.toBe(first);
  });

  it('renders the capture scene with bundled icons and the approved local camera preview', () => {
    [
      '拍照智能填报',
      '请将统计报表完整置于框内',
      'AI将识别指标名称、数值、同比和统计周期',
      '图片仅用于本次数据识别，不会用于模型训练',
      '相册',
      '自动',
      '<uni-icons',
      '/static/regional/ocr-capture-preview.png',
      "prototypeScene.value === 'capture'",
      "sheep.$router.go('/pages/region/ocr-review'",
      "prototypeScene: 'review'",
    ].forEach((fragment) => expect(pageSource).toContain(fragment));

    expect(pageSource).not.toContain('prototype-page-scaffold');
    expect(pageSource).not.toMatch(/\/app-api\/eco\//);
    expect(pageSource).not.toMatch(/<(?:svg|path)\b/i);
    expect(pageSource).not.toMatch(/\b(?:cicon|sicon)-/);
    expect(pageSource).not.toMatch(/::(before|after)/);
    expect(pageSource).not.toContain('@/e2e/visual/references');
  });
});
