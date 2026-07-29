import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { PNG } from 'pngjs';
import { comparePrototypeImages } from '../helpers/visual-compare';

test('creates deterministic comparison artifacts for identical prototype images', async () => {
  const appRoot = process.cwd();
  const referencePath = path.resolve(appRoot, 'e2e/visual/references/30-我的.png');

  const result = await comparePrototypeImages({
    prototypeKey: 'harness-identical',
    referencePath,
    actualPath: referencePath,
    referenceName: '30-我的.png',
    consoleErrors: [],
    unexpectedBackendRequests: [],
  });

  expect(result.diffPixelRatio).toBe(0);
  expect(result.referenceSize).toEqual([853, 2096]);
  expect(result.actualSize).toEqual([853, 2096]);
  expect(result.finalResult).toBe('passed');
  expect(fs.existsSync(result.diffPath)).toBe(true);
  expect(fs.existsSync(result.comparisonPath)).toBe(true);
  expect(fs.existsSync(result.resultPath)).toBe(true);
});

test('uses an explicit page-level diff limit without changing the default gate', async ({}, testInfo) => {
  const appRoot = process.cwd();
  const referencePath = path.resolve(appRoot, 'e2e/visual/references/30-我的.png');
  const reference = PNG.sync.read(fs.readFileSync(referencePath));
  const actual = PNG.sync.read(fs.readFileSync(referencePath));

  for (let y = 0; y < 20; y += 1) {
    for (let x = 0; x < actual.width; x += 1) {
      const offset = (actual.width * y + x) * 4;
      actual.data[offset] = 255;
      actual.data[offset + 1] = 0;
      actual.data[offset + 2] = 0;
      actual.data[offset + 3] = 255;
    }
  }

  const actualPath = testInfo.outputPath('page-level-threshold.png');
  fs.writeFileSync(actualPath, PNG.sync.write(actual));

  const result = await comparePrototypeImages({
    prototypeKey: 'harness-page-level-threshold',
    referencePath,
    actualPath,
    referenceName: '30-我的.png',
    consoleErrors: [],
    unexpectedBackendRequests: [],
    maxDiffPixelRatio: 0.05,
  });

  expect(result.diffPixelRatio).toBeGreaterThan(0.005);
  expect(result.diffPixelRatio).toBeLessThanOrEqual(0.05);
  expect(result.maxDiffPixelRatio).toBe(0.05);
  expect(result.finalResult).toBe('passed');
});
