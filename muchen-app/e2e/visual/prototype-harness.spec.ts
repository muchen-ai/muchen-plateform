import { expect, test } from '@playwright/test';
import { openPrototypeScene } from '../helpers/prototype-page';

test('captures the app at the prototype width without backend traffic', async ({ page }) => {
  const backendRequests: string[] = [];

  page.on('request', (request) => {
    if (/\/app-api\/eco\//.test(request.url())) {
      backendRequests.push(request.url());
    }
  });

  await openPrototypeScene(page, '30-profile');
  const box = await page.locator('#app').boundingBox();

  expect(Math.round(box?.width || 0)).toBe(853);
  expect(backendRequests).toEqual([]);
});
