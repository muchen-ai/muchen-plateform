const { test, expect } = require('@playwright/test');

const member = { id: 7, nickname: '小林', mobile: '13900000007' };
const photo = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
const entry = { id: 42, content: '备注里不能换行', status: 0, createTime: 1738836060000 };
const byText = (page, text) => page.getByText(text, { exact: true }).filter({ visible: true });
const button = (page, name) => page.getByRole('button', { name, exact: true });

async function mock(page, handler, authenticated = true) {
  if (authenticated) {
    await page.addInitScript(() => {
      localStorage.setItem('token', 'old-access');
      localStorage.setItem('refresh-token', 'old-refresh');
    });
  }
  await page.route('**/app-api/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const endpoint = url.pathname.split('/app-api/')[1];
    const overrides = await handler(endpoint, request, url.searchParams);
    if (overrides) return route.fulfill(overrides);
    let data = null;
    if (endpoint === 'member/user/get') data = member;
    if (endpoint === 'member/auth/login') data = { accessToken: 'new-access', refreshToken: 'new-refresh' };
    return route.fulfill({ json: { code: 0, data } });
  });
}

async function login(page) {
  await byText(page, '账号登录').click();
  await page.getByRole('spinbutton').fill(member.mobile);
  await page.locator('input[type=password]:visible').fill('test1234');
  await byText(page, '我已阅读并同意').click();
  await page.locator('.login-wrap:visible').getByText('登录', { exact: true }).click();
}

test('上传响应异常可重试，提交失败保留原文和请求号，成功后查看鉴权附件与回复', async ({ page }) => {
  const posts = [];
  let uploads = 0;
  let attachment;
  await mock(page, (endpoint, request, params) => {
    if (endpoint === 'feedback/upload') {
      expect(request.headers()['content-type']).toContain('multipart/form-data');
      expect(request.postDataBuffer().toString()).toContain('name="file"');
      uploads++;
      if (uploads === 1) return { body: 'not-json' };
      if (uploads === 2) return { status: 502 };
      return { json: { code: 0, data: 51 } };
    }
    if (endpoint === 'feedback/create') {
      posts.push(request.postDataJSON());
      if (posts.length === 1) return { json: { code: 500, msg: '提交暂时失败' } };
      return { json: { code: 0, data: entry.id } };
    }
    if (endpoint === 'feedback/page') return { json: { code: 0, data: { list: [entry], total: 1 } } };
    if (endpoint === 'feedback/get') {
      expect(params.get('id')).toBe('42');
      return { json: { code: 0, data: { ...entry, status: 2, reply: '已修复', attachmentIds: [51] } } };
    }
    if (endpoint === 'feedback/attachment') {
      attachment = { id: params.get('id'), headers: request.headers() };
      return { contentType: 'image/png', body: photo };
    }
  });
  await page.goto('/');
  await button(page, '提交反馈').click();
  const description = page.locator('textarea:visible');
  await description.fill('  ' + entry.content + '  ');
  const choose = page.waitForEvent('filechooser');
  await byText(page, '添加图片').click();
  await (await choose).setFiles({ name: 'photo.png', mimeType: 'image/png', buffer: photo });
  await byText(page, '重试').click();
  await byText(page, '重试').click();
  await expect(byText(page, '已上传')).toBeVisible();
  await button(page, '提交反馈').click();
  await expect(byText(page, '提交暂时失败')).toBeVisible();
  await expect(description).toHaveValue('  ' + entry.content + '  ');
  await button(page, '提交反馈').click();
  await expect(page).toHaveURL(/\/pages\/feedback\/list$/);
  expect(uploads).toBe(3);
  expect(posts).toHaveLength(2);
  expect(posts[0]).toEqual({ content: entry.content, attachmentIds: [51], requestId: expect.any(String) });
  expect(posts[1]).toEqual(posts[0]);
  await page.locator('.record:visible').filter({ hasText: entry.content }).click();
  await expect(byText(page, '已修复')).toBeVisible();
  await expect(page.locator('.attachments img')).toHaveAttribute('src', /^blob:/);
  expect(attachment.id).toBe('51');
  expect(attachment.headers.authorization).toContain('old-access');
  expect(attachment.headers['tenant-id']).toBeTruthy();
  await page.locator('[aria-label="返回"]:visible').click();
  await expect(byText(page, entry.content)).toBeVisible();
});

test('游客直达反馈详情，登录后保留编号', async ({ page }) => {
  await mock(page, (endpoint, request, params) => {
    if (endpoint === 'feedback/get') {
      expect(params.get('id')).toBe('42');
      return { json: { code: 0, data: entry } };
    }
  }, false);
  await page.goto('/pages/feedback/detail?id=42');
  await login(page);
  await expect(page).toHaveURL(/\/pages\/feedback\/detail\?id=42$/);
  await expect(byText(page, entry.content)).toBeVisible();
});

test('会员和反馈接口同时过期只刷新一次，分页与筛选互不串数据', async ({ page }) => {
  let refreshes = 0;
  let expired = 0;
  await mock(page, async (endpoint, request, params) => {
    if (endpoint === 'member/auth/refresh-token') {
      refreshes++;
      expect(params.get('refreshToken')).toBe('old-refresh');
      await expect.poll(() => expired).toBe(2);
      return { json: { code: 0, data: { accessToken: 'updated', refreshToken: 'updated-refresh' } } };
    }
    if (['member/user/get', 'feedback/page'].includes(endpoint)) {
      if (request.headers().authorization === 'old-access') {
        expired++;
        return endpoint === 'member/user/get' ? { status: 401 } : { json: { code: 401 } };
      }
      expect(request.headers().authorization).toContain('updated');
      if (endpoint === 'feedback/page') {
        if (params.has('status')) {
          expect(params.get('status')).toBe('2');
          expect(params.get('pageNo')).toBe('1');
          return { json: { code: 0, data: { list: [], total: 0 } } };
        }
        const second = { ...entry, id: 43, content: '第二页' };
        const list = [params.get('pageNo') === '1' ? entry : second];
        return { json: { code: 0, data: { list, total: 2 } } };
      }
    }
  });
  await page.goto('/pages/feedback/list');
  await expect(byText(page, entry.content)).toBeVisible();
  await byText(page, '加载更多').click();
  await expect(byText(page, '第二页')).toBeVisible();
  await byText(page, '已回复').click();
  await expect(byText(page, '该状态下暂无反馈')).toBeVisible();
  await expect(byText(page, '第二页')).toBeHidden();
  expect(refreshes).toBe(1);
});

test('刷新失败不重放提交，原账号重新登录可继续编辑', async ({ page }) => {
  let submissions = 0;
  let profiles = 0;
  await mock(page, endpoint => {
    if (endpoint === 'member/user/get') profiles++;
    if (endpoint === 'member/auth/refresh-token') return { json: { code: 401 } };
    if (endpoint === 'feedback/create') {
      submissions++;
      return { json: { code: 401 } };
    }
  });
  await page.goto('/pages/feedback/create');
  await expect.poll(() => profiles).toBe(1);
  const description = page.locator('textarea:visible');
  await description.fill(entry.content);
  await button(page, '提交反馈').click();
  await login(page);
  await expect(description).toHaveValue(entry.content);
  expect(submissions).toBe(1);
});

test('退出登录时仍在途的刷新结果不能恢复旧账号', async ({ page }) => {
  let releaseRefresh;
  const held = new Promise(resolve => { releaseRefresh = resolve; });
  let started = false;
  let revoked;
  await mock(page, async (endpoint, request) => {
    if (endpoint === 'member/user/get') return { json: { code: 401 } };
    if (endpoint === 'member/auth/refresh-token') {
      started = true;
      await held;
      return { json: { code: 0, data: { accessToken: 'stale-access', refreshToken: 'stale-refresh' } } };
    }
    if (endpoint === 'member/auth/logout') {
      revoked = request.headers().authorization;
      return { json: { code: 0, data: true } };
    }
  });
  await page.goto('/pages/public/setting');
  await expect.poll(() => started).toBe(true);
  await button(page, '退出登录').click();
  await byText(page, '退出').click();
  await expect(byText(page, '未登录')).toBeVisible();
  const response = page.waitForResponse('**/member/auth/refresh-token*');
  releaseRefresh();
  await (await response).finished();
  await expect.poll(() => revoked).toContain('old-access');
  await expect(byText(page, '未登录')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();
});
