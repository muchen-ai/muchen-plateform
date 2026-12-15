const { test, expect } = require('@playwright/test');
const { loadEnv } = require('vite');
const admin = loadEnv('development', process.cwd(), 'MUCHEN_').MUCHEN_ADMIN_ORIGIN;

async function serve(context, home) {
  const agreements = {
    userAgreement: '第一条\n提交前请核对反馈内容。',
    privacyPolicy: '照片中的 <地址> 请事先遮挡。',
    aboutUs: '有问题请提交反馈。',
  };
  const config = { name: '邻里服务', theme: { primaryColor: '#176249' }, agreements };
  await context.route('**/app-api/**', route => {
    const data = route.request().url().endsWith('/app/config')
      ? config
      : { home, property: { tabBar: { items: [] } } };
    return route.fulfill({ json: { code: 0, data } });
  });
  return config;
}

test('损坏的装修回退到默认首页，主题和协议在登录与设置页生效', async ({ page, context }) => {
  const config = await serve(context, { components: [{ id: 'NoticeBar', property: {} }] });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: config.name })).toBeVisible();
  await expect(page.locator('.u-tabbar-item:visible')).toHaveCount(2);
  await expect(page.getByRole('button', { name: '提交反馈' })).toHaveCSS('background-color', 'rgb(23, 98, 73)');
  await page.getByRole('button', { name: '个人资料' }).click();
  await page.getByText('《用户协议》', { exact: true }).click();
  await expect(page.locator('.protocol-body:visible')).toContainText(config.agreements.userAgreement);
  await page.getByText('返回登录', { exact: true }).click();
  await page.getByText('取消', { exact: true }).click();
  await page.getByRole('button', { name: '系统设置' }).click();
  await page.getByRole('button', { name: '隐私政策' }).click();
  await expect(page.locator('.document:visible')).toContainText(config.agreements.privacyPolicy);
});

test('管理端预览握手仅临时显示草稿，刷新后恢复已发布模板', async ({ context, page, baseURL }) => {
  const home = title => ({ components: [{ id: 'TitleBar', property: { title } }] });
  await serve(context, home('已发布的公告'));
  await page.route(admin + '/preview-test', route => route.fulfill({
    contentType: 'text/html',
    body: '<button>打开预览</button>',
  }));
  await page.goto(admin + '/preview-test');
  await page.evaluate(({ baseURL, draft }) => {
    document.querySelector('button').onclick = () => {
      const popup = window.open(baseURL + '/?preview=1');
      window.addEventListener('message', event => {
        if (event.source !== popup || event.data?.type !== 'muchen:preview-ready') return;
        popup.postMessage({ type: 'muchen:preview', template: { home: draft } }, baseURL);
      }, { once: true });
    };
  }, { baseURL, draft: home('尚未发布的草稿') });
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('button').click()]);
  await expect(popup.getByText('尚未发布的草稿')).toBeVisible();
  await expect.poll(() => popup.evaluate(() => localStorage.getItem('app-store'))).toContain('已发布的公告');
  expect(await popup.evaluate(() => localStorage.getItem('app-store'))).not.toContain('尚未发布的草稿');
  await popup.goto(baseURL);
  await expect(popup.getByText('已发布的公告')).toBeVisible();
});

test('装修搜索保留特殊字符，功能列表按搜索词筛选', async ({ page, context }) => {
  await serve(context, { components: [{ id: 'SearchBar', property: { placeholder: '查找功能' } }] });
  await page.goto('/');
  const input = page.locator('.search-content input:visible');
  await input.fill('反馈&?=50%');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/pages\/index\/page\?/);
  // H5 导航会对参数再次做 URI 转义，按页面收到的值和刷新后的值验收。
  expect([...new URL(page.url()).searchParams.keys()]).toEqual(['keyword']);
  const query = page.locator('.search input:visible');
  await expect(query).toHaveValue('反馈&?=50%');
  await page.reload();
  await expect(query).toHaveValue('反馈&?=50%');
  await query.fill('昵称');
  await expect(page.getByRole('button', { name: '个人资料' })).toBeVisible();
  await expect(page.getByRole('button', { name: '系统设置' })).toBeHidden();
});
