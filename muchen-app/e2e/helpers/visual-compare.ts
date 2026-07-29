import fs from 'node:fs';
import path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

type ComparePrototypeImagesInput = {
  prototypeKey: string;
  referencePath: string;
  actualPath: string;
  referenceName: string;
  consoleErrors: string[];
  unexpectedBackendRequests: string[];
  maxDiffPixelRatio?: number;
};

const DEFAULT_MAX_DIFF_PIXEL_RATIO = 0.005;

const ensureDirectory = (directory: string) => {
  fs.mkdirSync(directory, { recursive: true });
};

const readPng = (filePath: string) => PNG.sync.read(fs.readFileSync(filePath));

const writePng = (filePath: string, image: PNG) => {
  fs.writeFileSync(filePath, PNG.sync.write(image));
};

const createComparison = (reference: PNG, actual: PNG, diff: PNG) => {
  const width = Math.max(reference.width, actual.width, diff.width);
  const height = Math.max(reference.height, actual.height, diff.height);
  const comparison = new PNG({ width: width * 3, height, colorType: 6 });
  comparison.data.fill(255);

  PNG.bitblt(reference, comparison, 0, 0, reference.width, reference.height, 0, 0);
  PNG.bitblt(actual, comparison, 0, 0, actual.width, actual.height, width, 0);
  PNG.bitblt(diff, comparison, 0, 0, diff.width, diff.height, width * 2, 0);

  return comparison;
};

export const comparePrototypeImages = async ({
  prototypeKey,
  referencePath,
  actualPath,
  referenceName,
  consoleErrors,
  unexpectedBackendRequests,
  maxDiffPixelRatio = DEFAULT_MAX_DIFF_PIXEL_RATIO,
}: ComparePrototypeImagesInput) => {
  const outputRoot = path.resolve(process.cwd(), 'e2e/visual');
  const actualDirectory = path.resolve(outputRoot, 'actual');
  const diffDirectory = path.resolve(outputRoot, 'diff');
  const comparisonDirectory = path.resolve(outputRoot, 'comparison');
  const resultDirectory = path.resolve(outputRoot, 'results');

  [actualDirectory, diffDirectory, comparisonDirectory, resultDirectory].forEach(ensureDirectory);

  const reference = readPng(referencePath);
  const actual = readPng(actualPath);
  const sameSize = reference.width === actual.width && reference.height === actual.height;
  const diff = new PNG({
    width: reference.width,
    height: reference.height,
    colorType: 6,
  });

  const mismatchedPixels = sameSize
    ? pixelmatch(reference.data, actual.data, diff.data, reference.width, reference.height, {
        threshold: 0.1,
        includeAA: false,
      })
    : reference.width * reference.height;
  const diffPixelRatio = mismatchedPixels / (reference.width * reference.height);

  const actualOutputPath = path.resolve(actualDirectory, `${prototypeKey}.png`);
  const diffPath = path.resolve(diffDirectory, `${prototypeKey}.png`);
  const comparisonPath = path.resolve(comparisonDirectory, `${prototypeKey}.png`);
  const resultPath = path.resolve(resultDirectory, `${prototypeKey}.json`);

  fs.copyFileSync(actualPath, actualOutputPath);
  writePng(diffPath, diff);
  writePng(comparisonPath, createComparison(reference, actual, diff));

  const finalResult =
    sameSize &&
    diffPixelRatio <= maxDiffPixelRatio &&
    consoleErrors.length === 0 &&
    unexpectedBackendRequests.length === 0
      ? 'passed'
      : 'blocked';

  const result = Object.freeze({
    reference: referenceName,
    referenceSize: [reference.width, reference.height],
    actualSize: [actual.width, actual.height],
    diffPixelRatio,
    maxDiffPixelRatio,
    consoleErrors: [...consoleErrors],
    unexpectedBackendRequests: [...unexpectedBackendRequests],
    finalResult,
    actualPath: actualOutputPath,
    diffPath,
    comparisonPath,
    resultPath,
  });

  fs.writeFileSync(resultPath, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  return result;
};
