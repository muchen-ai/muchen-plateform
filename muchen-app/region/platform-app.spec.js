import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const platformSource = fs.readFileSync(
  path.join(process.cwd(), 'sheep/platform/index.js'),
  'utf8',
);

describe('native App platform detection', () => {
  it('identifies an APP-PLUS build before checking for unsupported platforms', () => {
    const appPlatformBlock = platformSource.match(
      /\/\/ #ifdef APP-PLUS[\s\S]*?name = 'App';[\s\S]*?platform = 'app';[\s\S]*?\/\/ #endif/,
    );

    expect(appPlatformBlock).not.toBeNull();
    expect(platformSource.indexOf(appPlatformBlock[0])).toBeLessThan(
      platformSource.indexOf("title: '暂不支持该平台'"),
    );
  });
});
