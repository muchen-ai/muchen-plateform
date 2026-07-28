import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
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
