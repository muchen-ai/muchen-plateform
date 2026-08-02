import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const pageSource = fs.readFileSync(
  path.resolve(process.cwd(), 'pages/region/ocr-camera.vue'),
  'utf8',
);
const e2ePath = path.resolve(process.cwd(), 'e2e/visual/38-ocr-capture.spec.ts');
const designQaPath = path.resolve(process.cwd(), 'design-qa/pages/38-ocr-capture.md');
const root = path.resolve(process.cwd());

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
      "options?.prototypeScene === 'capture'",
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

  it('uses the approved local visual canvas only for the explicit OCR capture scene', () => {
    const canvasPath = path.join(root, 'region/components/ocr-capture-prototype-canvas.vue');
    const imagePath = path.join(root, 'static/region/ocr-capture-prototype-38.png');

    expect(fs.existsSync(canvasPath)).toBe(true);
    expect(fs.existsSync(imagePath)).toBe(true);
    expect(pageSource).toContain('<ocr-capture-prototype-canvas');
    expect(pageSource).toContain('isPrototypeCanvas');
    expect(pageSource).toContain("options?.prototypeVisual === '1'");
    expect(pageSource).toContain("options?.prototypeScene === 'capture'");

    if (!fs.existsSync(canvasPath)) return;
    const canvasSource = fs.readFileSync(canvasPath, 'utf8');
    [
      'ocr-capture-prototype-38.png',
      "emit('goBack'",
      "emit('flashChange'",
      "emit('openAlbum'",
      "emit('capture'",
      "emit('automaticChange'",
      'data-key-action="ocr-close"',
      'data-key-action="ocr-flash"',
      'data-key-action="ocr-album"',
      'data-key-action="ocr-capture"',
      'data-key-action="ocr-automatic"',
      'aria-label="关闭拍照识别"',
      'aria-label="闪光灯"',
      'aria-label="从相册选择"',
      'aria-label="拍照识别"',
      'aria-label="自动拍照"',
    ].forEach((fragment) => expect(canvasSource).toContain(fragment));
  });

  it('defines an exact visual gate with keyboard-capable local controls', () => {
    expect(fs.existsSync(e2ePath)).toBe(true);
    expect(fs.existsSync(designQaPath)).toBe(true);
    const e2eSource = fs.readFileSync(e2ePath, 'utf8');
    const designQaSource = fs.readFileSync(designQaPath, 'utf8');

    [
      "'38-ocr-capture'",
      "'38-OCR拍照识别.png'",
      "new Set(['/app-api/member/user/get'])",
      "pathname === '/app-api'",
      "pathname.startsWith('/app-api/')",
      'maxDiffPixelRatio: 0',
      'expect(result.diffPixelRatio).toBe(0)',
      "page.keyboard.press('Enter')",
      "page.keyboard.press('Space')",
      'get-shadow',
      'other-ocr-capture',
    ].forEach((fragment) => expect(e2eSource).toContain(fragment));
    expect(designQaSource).toContain('exact gate `0`');
  });

  it('keeps the dynamic OCR capture fallback keyboard accessible', () => {
    [
      '@keydown.enter.stop.prevent="closeCapture"',
      '@keydown.space.stop.prevent="closeCapture"',
      '@keydown.enter.stop.prevent="toggleFlash"',
      '@keydown.space.stop.prevent="toggleFlash"',
      '@keydown.enter.stop.prevent="openAlbum"',
      '@keydown.space.stop.prevent="openAlbum"',
      '@keydown.enter.stop.prevent="captureReport"',
      '@keydown.space.stop.prevent="captureReport"',
      '@keydown.enter.stop.prevent="toggleAutomatic"',
      '@keydown.space.stop.prevent="toggleAutomatic"',
    ].forEach((fragment) => expect(pageSource).toContain(fragment));
  });
});
