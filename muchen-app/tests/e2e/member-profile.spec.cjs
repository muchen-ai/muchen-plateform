const { test, expect } = require('@playwright/test');

async function openAccount(page) {
  await page.goto('/');
  await page.locator('.u-tabbar-item:visible').getByText('我的', { exact: true }).click();
  await expect(page).toHaveURL(/\/pages\/index\/user$/);
}

test('游客取消后留在我的，切换根栏目不累积页面', async ({ page }) => {
  await page.route('**/app-api/**', route => route.fulfill({ json: { code: 0, data: null } }));
  await openAccount(page);
  const login = page.getByRole('button', { name: '登录', exact: true });
  await page.keyboard.press('Tab');
  await login.focus();
  await expect(login).toBeFocused();
  await expect(login).not.toHaveCSS('outline-style', 'none');
  await login.press('Enter');
  await expect(page.getByText('账号登录', { exact: true })).toBeVisible();
  await page.getByText('取消', { exact: true }).click();
  await expect(page.getByText('账号登录', { exact: true })).toBeHidden();
  const initialHistory = await page.evaluate(() => history.length);
  const tabs = page.locator('.u-tabbar-item:visible');
  for (let i = 0; i < 10; i++) {
    await tabs.getByText('首页', { exact: true }).click();
    await tabs.getByText('我的', { exact: true }).click();
  }
  await tabs.getByText('我的', { exact: true }).click();
  await expect(page).toHaveURL(/\/pages\/index\/user$/);
  expect(await page.evaluate(() => history.length)).toBe(initialHistory);
  await expect(tabs).toHaveCount(2);
  await expect(page.locator('uni-page-head:visible')).toHaveCount(0);
  await expect(page.getByText('未登录', { exact: true })).toBeVisible();
});

test('登录续接资料页，保存失败保留草稿，成功后返回并回显', async ({ page }) => {
  const member = { id: 1, nickname: '原昵称', mobile: '13900000001' };
  const updates = [];
  let failNextRead = false;
  await page.route('**/app-api/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    let data = null;
    if (path.endsWith('/member/auth/login')) {
      data = { accessToken: 'test-member', refreshToken: 'test-refresh' };
    } else if (path.endsWith('/member/user/get')) {
      if (failNextRead) {
        failNextRead = false;
        await route.fulfill({ json: { code: 500, msg: '稍后重试' } });
        return;
      }
      data = member;
    } else if (path.endsWith('/member/user/update') && request.method() === 'PUT') {
      updates.push(request.postDataJSON());
      if (updates.length === 1) {
        await route.fulfill({ json: { code: 500, msg: '暂时无法保存' } });
        return;
      }
      member.nickname = request.postDataJSON().nickname;
      failNextRead = true;
      data = true;
    }
    await route.fulfill({ json: { code: 0, data } });
  });
  await openAccount(page);
  await page.getByText('登录', { exact: true }).filter({ visible: true }).click();
  await page.getByText('账号登录', { exact: true }).click();
  await page.getByRole('spinbutton').fill(member.mobile);
  await page.locator('input[type=password]:visible').fill('test1234');
  await page.getByText('我已阅读并同意', { exact: true }).click();
  await page.locator('.login-wrap:visible').getByText('登录', { exact: true }).click();
  const nickname = page.locator('.profile-page input:visible');
  await expect(nickname).toHaveValue('原昵称');
  await nickname.fill('  新昵称  ');
  const save = page.getByText('保存', { exact: true });
  await save.click();
  await expect(nickname).toHaveValue('  新昵称  ');
  await expect(page.locator('.error')).toHaveText('暂时无法保存');
  await save.click();
  await page.getByText('重新同步', { exact: true }).click();
  await expect(page).toHaveURL(/\/pages\/index\/user$/);
  await expect(page.getByText('新昵称', { exact: true })).toBeVisible();
  expect(updates).toEqual([{ nickname: '新昵称' }, { nickname: '新昵称' }]);
  await page.getByText('编辑昵称', { exact: true }).click();
  await expect(nickname).toHaveValue('新昵称');
  await page.reload();
  await expect(nickname).toHaveValue('新昵称');
  await page.locator('[aria-label="返回"]:visible').click();
  await expect(page).toHaveURL(/\/pages\/index\/user$/);
});

for (const entry of ['/pages/user/info', '/pages/index/login']) {
  test(`游客直达 ${entry} 时在我的打开登录，取消后留在栏目`, async ({ page }) => {
    await page.route('**/app-api/**', route => route.fulfill({ json: { code: 0, data: null } }));
    await page.goto(entry);
    const cancel = page.getByText('取消', { exact: true });
    await expect(cancel).toBeVisible();
    await cancel.click();
    await expect(page).toHaveURL(/\/pages\/index\/user$/);
    await expect(page.getByText('未登录', { exact: true })).toBeVisible();
  });
}
