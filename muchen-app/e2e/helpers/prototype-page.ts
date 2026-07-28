import fs from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';

type PrototypeManifestItem = {
  prototypeKey: string;
  route: string;
  scene: string;
};

const manifestPath = path.resolve(process.cwd(), 'e2e/visual/prototype-manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as PrototypeManifestItem[];

const demoUser = Object.freeze({
  id: 1,
  username: 'xinxingAdmin',
  nickname: '兰州市区域智能问数演示用户',
  deptName: '兰州市统计局',
  roles: ['superAdmin'],
  avatar: '/static/regional/logo-mark.png',
});

const mockApiResponse = (url: string) => {
  if (url.includes('/member/user/get')) {
    return { code: 0, data: demoUser, msg: '' };
  }

  return { code: 0, data: null, msg: '' };
};

export const openPrototypeScene = async (page: Page, prototypeKey: string) => {
  const target = manifest.find((item) => item.prototypeKey === prototypeKey);
  if (!target) {
    throw new Error(`Unknown prototype scene: ${prototypeKey}`);
  }

  await page.addInitScript(() => {
    window.localStorage.setItem('token', 'prototype-visual-token');
    window.localStorage.setItem('refresh-token', 'prototype-visual-refresh-token');
  });

  await page.route('**/app-api/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify(mockApiResponse(route.request().url())),
    });
  });

  const query = new URLSearchParams({
    prototypeScene: target.scene,
    prototypeVisual: '1',
  });

  await page.goto(`${target.route}?${query.toString()}`, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    await document.fonts?.ready;
    const images = Array.from(document.images);
    await Promise.all(
      images.map((image) => {
        if (image.complete) {
          return Promise.resolve();
        }

        return new Promise<void>((resolve) => {
          image.addEventListener('load', () => resolve(), { once: true });
          image.addEventListener('error', () => resolve(), { once: true });
        });
      }),
    );
  });
};
