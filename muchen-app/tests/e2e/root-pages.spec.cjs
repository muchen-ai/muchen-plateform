const { test, expect } = require('@playwright/test');

async function serveApp(page, dataFor) {
  await page.route('**/app-api/**', route => route.fulfill({
    json: { code: 0, data: dataFor(new URL(route.request().url())) ?? null },
  }));
}

test('默认首页使用项目品牌，两个入口可操作并能返回首页', async ({ page }) => {
  await serveApp(page, ({ pathname }) => {
    if (pathname.endsWith('/app/config')) return { name: '社区服务', logo: '/static/favicon.png' };
    if (pathname.endsWith('/app/decorate/template')) return { home: {} };
  });
  await page.goto('/');
  const brand = page.getByText('社区服务', { exact: true });
  await expect(brand).toBeVisible();
  await expect(page.locator('uni-image img[src$="/static/favicon.png"]')).toBeAttached();
  const profile = page.getByRole('button', { name: '个人资料', exact: true });
  await page.keyboard.press('Tab');
  await profile.focus();
  await expect(profile).toBeFocused();
  await expect(profile).not.toHaveCSS('outline-style', 'none');
  await profile.press('Enter');
  await expect(page.getByText('账号登录', { exact: true })).toBeVisible();
  await page.getByText('取消', { exact: true }).click();
  await expect(page.getByText('账号登录', { exact: true })).toBeHidden();
  await expect(brand).toBeVisible();
  await page.getByText('系统设置', { exact: true }).click();
  await expect(page).toHaveURL(/\/pages\/public\/setting$/);
  await page.locator('[aria-label="返回"]:visible').click();
  await expect(brand).toBeVisible();
});

const customTabs = {
  style: { activeColor: '#8b2626', color: '#403a37' },
  items: [
    { text: '社区', url: '/pages/index/index', activeIconUrl: '/static/favicon.png', iconUrl: '/static/logo.png' },
    { text: '账户', url: '/pages/index/user', activeIconUrl: '/static/favicon.png', iconUrl: '/static/logo.png' },
  ],
};

test('业务装修预览保留自定义内容、栏目名称、选中色和图标', async ({ page }) => {
  await serveApp(page, ({ pathname, searchParams }) => {
    if (!pathname.endsWith('/app/decorate/template') || searchParams.get('id') !== '8') return;
    return {
      property: { tabBar: customTabs },
      home: { components: [{ id: 'TitleBar', property: { title: '社区活动', style: {} } }] },
    };
  });
  await page.goto('/?templateId=8');
  await expect(page.getByText('社区活动', { exact: true })).toBeVisible();
  await expect(page.getByText('个人资料', { exact: true })).toBeHidden();
  const tabs = page.locator('.u-tabbar-item:visible');
  const home = tabs.filter({ hasText: '社区' });
  const account = tabs.filter({ hasText: '账户' });
  await expect(home.getByText('社区')).toHaveCSS('color', 'rgb(139, 38, 38)');
  await expect(home.locator('img')).toHaveAttribute('src', /\/static\/favicon\.png$/);
  await expect(account.locator('img')).toHaveAttribute('src', /\/static\/logo\.png$/);
  await page.route('**/app/decorate/template*', route => route.fulfill({
    json: { code: 500, msg: '暂时不可用' },
  }), { times: 1 });
  const refresh = page.waitForRequest('**/app/decorate/template*');
  const touch = await page.context().newCDPSession(page);
  await touch.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 160, y: 180 }] });
  for (const y of [220, 390]) {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 160, y }] });
  }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(new URL((await refresh).url()).searchParams.get('id')).toBe('8');
  await expect(page.getByText('首页刷新失败，请重试', { exact: true })).toBeVisible();
  await expect(page.getByText('社区活动', { exact: true })).toBeVisible();
  await account.press('Enter');
  await expect(page).toHaveURL(/\/pages\/index\/user$/);
  await expect(account).toHaveAttribute('aria-current', 'page');
  await expect(account.getByText('账户')).toHaveCSS('color', 'rgb(139, 38, 38)');
  await expect(account.locator('img')).toHaveAttribute('src', /\/static\/favicon\.png$/);
});

test('业务显式配置空首页时保留空白内容', async ({ page }) => {
  await serveApp(page, ({ pathname }) => {
    if (pathname.endsWith('/app/decorate/template')) {
      return { property: { tabBar: customTabs }, home: { components: [] } };
    }
  });
  await page.goto('/');
  await expect(page.locator('.u-tabbar-item:visible').getByText('社区')).toBeVisible();
  await expect(page.getByText('个人资料', { exact: true })).toBeHidden();
  await expect(page.getByText('系统设置', { exact: true })).toBeHidden();
});

test('清除业务装修后刷新可替换本地缓存，品牌图片失效时显示本地图标', async ({ page }) => {
  let home = { components: [{ id: 'TitleBar', property: { title: '本地已缓存的活动', style: {} } }] };
  await serveApp(page, ({ pathname }) => {
    if (pathname.endsWith('/app/decorate/template')) return { home };
    if (pathname.endsWith('/app/config')) return { name: '社区服务', logo: '/missing-community-logo.png' };
  });
  await page.route('**/missing-community-logo.png', route => route.fulfill({ status: 404 }));
  await page.goto('/');
  await expect(page.getByText('本地已缓存的活动', { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('app-store'))).toContain('本地已缓存的活动');
  home = null;
  const missingLogo = page.waitForResponse('**/missing-community-logo.png');
  await page.reload();
  expect((await missingLogo).status()).toBe(404);
  await expect(page.getByRole('heading', { name: '社区服务' })).toBeVisible();
  await expect(page.getByRole('button', { name: '个人资料' })).toBeVisible();
  await expect(page.getByText('本地已缓存的活动', { exact: true })).toBeHidden();
  await expect(page.locator('.brand-logo img')).toHaveAttribute('src', /\/static\/logo\.png$/);
});

test('窄屏会员长昵称与编辑入口均可用', async ({ page }) => {
  const nickname = '社区服务中心志愿者'.repeat(3) + '负责人';
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => localStorage.setItem('token', 'test-member'));
  await serveApp(page, ({ pathname }) => {
    if (pathname.endsWith('/member/user/get')) return { id: 2, nickname, mobile: '', avatar: '' };
  });
  await page.goto('/pages/index/user');
  await expect(page.getByText(nickname, { exact: true })).toBeVisible();
  await expect(page.getByText('未绑定手机号', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByText('编辑昵称', { exact: true }).click();
  await expect(page.locator('.profile-page input:visible')).toHaveValue(nickname);
});
