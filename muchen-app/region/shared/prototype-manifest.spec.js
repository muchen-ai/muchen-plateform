import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PNG } from 'pngjs';

const appRoot = process.cwd();
const manifestPath = path.resolve(appRoot, 'e2e/visual/prototype-manifest.json');
const referenceRoot = path.resolve(appRoot, 'e2e/visual/references');

const readManifest = () => {
  if (!fs.existsSync(manifestPath)) {
    return [];
  }

  return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
};

describe('43-page prototype visual manifest', () => {
  it('locks every prototype id and reference image exactly once', () => {
    const manifest = readManifest();

    expect(manifest).toHaveLength(43);
    expect(manifest.map((item) => item.id)).toEqual(
      Array.from({ length: 43 }, (_, index) => String(index + 1).padStart(2, '0')),
    );
    expect(new Set(manifest.map((item) => item.reference)).size).toBe(43);
  });

  it('records the source dimensions and points to every immutable PNG', () => {
    const manifest = readManifest();

    manifest.forEach((item) => {
      const referencePath = path.resolve(referenceRoot, item.reference);
      expect(fs.existsSync(referencePath), item.reference).toBe(true);
      const image = PNG.sync.read(fs.readFileSync(referencePath));
      expect(item.width, `${item.reference} width`).toBe(image.width);
      expect(item.height, `${item.reference} height`).toBe(image.height);
    });
  });

  it('assigns a stable route, scene and prototype key to every page', () => {
    const manifest = readManifest();

    expect(manifest.every((item) => item.route.startsWith('/pages/'))).toBe(true);
    expect(manifest.every((item) => item.scene.length > 0)).toBe(true);
    expect(new Set(manifest.map((item) => item.prototypeKey)).size).toBe(43);
  });
});
