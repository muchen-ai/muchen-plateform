// 运行 build:local 后，复用小程序端的 Playwright。在临时端口上运行，所有接口均为本地模拟。
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { loadEnv, preview } from 'vite'

const requireApp = createRequire(new URL('../../muchen-app/package.json', import.meta.url))
const { chromium, expect } = requireApp('@playwright/test')
const env = loadEnv('env.local', process.cwd())
const server = await preview({
  mode: 'env.local',
  preview: { host: '127.0.0.1', port: 0, open: false },
  logLevel: 'error'
})
const origin = server.resolvedUrls.local[0]
let browser
try {
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  })
  const context = await browser.newContext()
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.setDefaultTimeout(15000)
  const menu = (path, name, component, componentName) => ({
    path,
    name,
    component,
    componentName,
    visible: true,
    parentId: 1
  })
  const user = {
    user: { id: 7, nickname: '测试账号' },
    roles: [],
    permissions: ['*:*:*'],
    menus: [
      {
        name: '应用管理',
        path: '/app',
        parentId: 0,
        visible: true,
        children: [
          menu('feedback', '意见反馈', 'feedback/index', 'Feedback'),
          menu('config', '应用配置', 'app/config/index', 'AppConfig'),
          menu('decorate', '首页装修', 'app/decorate/index', 'AppDecorate')
        ]
      }
    ]
  }
  const ticket = { id: 1, memberId: 7, content: '测试反馈', status: 0, createTime: Date.now() }
  let config = { name: '测试应用', logo: '/static/logo.png', tenantId: 1, version: '1.0' }
  let template = {
    id: 1,
    version: 2,
    name: '测试首页',
    property: {},
    home: {},
    user: { legacy: 1 }
  }
  let refreshCount = 0
  let staleRequests = 0
  let tenantFetches = 0
  let expired = false
  let selectedStatus
  let attachmentHeaders
  let restore
  const h5 = new URL('/?preview=1', env.VITE_APP_H5_DOMAIN)
  await context.route('**/*', async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.origin === new URL(origin).origin) return route.continue()
    if (url.href === h5.href) {
      return route.fulfill({
        contentType: 'text/html',
        body: `<script>
        addEventListener('message', event => { window.received = event.data })
        window.opener.postMessage({ type: 'muchen:preview-ready' }, '${new URL(origin).origin}')
      </script>`
      })
    }
    if (!url.pathname.startsWith('/admin-api/')) return route.abort()
    const ok = (data) => route.fulfill({ json: { code: 0, data } })
    const path = url.pathname.slice('/admin-api'.length)
    if (path === '/system/tenant/get-by-website') {
      tenantFetches++
      return ok(null)
    }
    if (path === '/system/tenant/get-id-by-name') return ok(1)
    if (path === '/system/auth/login') {
      return ok({ accessToken: refreshCount ? 'fresh' : 'old', refreshToken: 'refresh' })
    }
    if (path === '/system/auth/refresh-token') {
      refreshCount++
      if (expired) return route.fulfill({ json: { code: 401 } })
      return ok({ accessToken: 'fresh', refreshToken: 'renewed' })
    }
    if (req.headers().authorization === 'Bearer old' || expired) {
      staleRequests++
      return path.includes('dict-data')
        ? route.fulfill({ status: 401 })
        : route.fulfill({ json: { code: 401 } })
    }
    if (path === '/system/auth/get-permission-info') return ok(user)
    if (path === '/system/dict-data/simple-list')
      return ok([{ dictType: 'test', value: '1', label: '一' }])
    if (path === '/app/config/get') return ok(config)
    if (path === '/app/config/update') config = { ...config, ...req.postDataJSON() }
    if (path === '/app/decorate-template/get') return ok(template)
    if (path === '/app/decorate-template/update') {
      template = { ...req.postDataJSON(), canRestore: true, version: 3 }
    }
    if (path === '/app/decorate-template/restore') {
      restore = req.postDataJSON()
      template = { ...template, version: 4, home: {} }
    }
    if (path === '/feedback/page') {
      selectedStatus = url.searchParams.get('status')
      return ok({ list: [ticket], total: 1 })
    }
    if (path === '/feedback/get') return ok({ ...ticket, attachmentIds: [42] })
    if (path === '/feedback/attachment') {
      attachmentHeaders = req.headers()
      return route.fulfill({
        contentType: 'image/gif',
        body: Buffer.from('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==', 'base64')
      })
    }
    if (path === '/feedback/accept') ticket.status = 1
    if (path === '/feedback/reply')
      Object.assign(ticket, { status: 2, reply: req.postDataJSON().reply })
    return ok(true)
  })

  const button = (name) => page.getByRole('button', { name, exact: true })
  await page.addInitScript(() => {
    if (location.pathname !== '/login' || localStorage.loginForm) return
    const v = JSON.stringify({
      tenantName: '测试',
      username: 'tester',
      password: 'legacy',
      rememberMe: true
    })
    localStorage.loginForm = JSON.stringify({ c: Date.now(), e: Date.now() + 60000, v })
  })
  await page.goto(origin + 'login')
  const password = page.locator('.login-form input[type=password]:visible')
  await expect(password).toHaveValue('')
  await password.fill('smoke-only')
  await password.press('Enter')
  await page.locator('.links a').first().waitFor()
  const remembered = await page.evaluate(() => JSON.parse(JSON.parse(localStorage.loginForm).v))
  assert.deepEqual(remembered, { username: 'tester', tenantName: '测试', rememberMe: true })
  assert.equal(tenantFetches, 1)
  assert.equal(refreshCount, 1)
  assert.equal(staleRequests, 2)
  console.log('登录、缓存迁移和并发 401 刷新通过')

  if (env.VITE_FEEDBACK_ENABLED !== 'false') {
    await page.locator('.links a', { hasText: '意见反馈' }).click()
    await page.getByText('待处理', { exact: true }).first().click()
    await expect.poll(() => selectedStatus).toBe('0')
    await button('查看').click()
    await page.locator('.el-drawer img').waitFor()
    assert.equal(attachmentHeaders.authorization, 'Bearer fresh')
    assert.equal(attachmentHeaders['tenant-id'], '1')
    await button('受理反馈').click()
    await expect(button('发送回复')).toBeDisabled()
    await page.locator('.el-drawer textarea').fill(' 已处理 ')
    await button('发送回复').click()
    await page.getByText('已处理', { exact: true }).waitFor()
    assert.equal(ticket.status, 2)
    console.log('反馈受理、鉴权附件和回复通过')
  } else {
    await expect(page.getByText('意见反馈')).toHaveCount(0)
    console.log('停用反馈后工作台和菜单均无入口')
  }

  await page.goto(origin + 'app/config')
  await page.getByLabel('应用名称').fill('新名称')
  await page.getByLabel('用户协议').fill('测试协议')
  await button('保存配置').click()
  await page.getByText('配置已保存').waitFor()
  assert.equal(config.name, '新名称')
  assert.equal(config.agreements.userAgreement, '测试协议')

  await page.goto(origin + 'app/decorate')
  const json = page.getByLabel('模板 JSON')
  for (const [draft, expected] of [
    [{ property: { tabBar: { items: [] } }, home: {} }, 'tabBar.items'],
    [{ property: {}, home: { components: [{ id: 'Unknown', property: {} }] } }, 'components[0].id'],
    [
      {
        property: {},
        home: { components: [{ id: 'MenuList', property: { list: [{ url: '/unknown' }] } }] }
      },
      'list[0].url'
    ]
  ]) {
    await json.fill(JSON.stringify(draft))
    await button('保存并发布').click()
    await expect(page.locator('.el-form-item__error')).toContainText(expected)
    assert.equal(template.version, 2)
  }
  await json.fill('{"property":{},"home":{"components":[]}}')
  const popupReady = page.waitForEvent('popup')
  await button('预览首页').click()
  const popup = await popupReady
  await popup.waitForFunction(() => window.received?.type === 'muchen:preview')
  assert.deepEqual(await popup.evaluate(() => window.received.template.home), { components: [] })
  await popup.close()
  assert.equal(template.version, 2)
  await button('保存并发布').click()
  await button('恢复上一版').click()
  await button('确认恢复').click()
  await page.getByText('当前版本 4').waitFor()
  assert.deepEqual(restore, { id: 1, version: 3 })
  assert.deepEqual(template.user, { legacy: 1 })
  console.log('应用配置、装修校验、独立预览、发布及上一版恢复通过')

  user.permissions = ['app:config:query']
  await page.goto(origin + 'app/config')
  await expect(page.getByLabel('应用名称')).toBeDisabled()
  await expect(button('保存配置')).toHaveCount(0)
  expired = true
  await page.evaluate(() => sessionStorage.clear())
  await page.goto(origin + 'index')
  await password.waitFor()
  assert.equal(refreshCount, 2)
  assert.equal(staleRequests, 4)
  assert.equal(await page.evaluate(() => localStorage.getItem('ACCESS_TOKEN')), null)
  expired = false
  await password.fill('smoke-only')
  await password.press('Enter')
  await page.locator('.links a').first().waitFor()
  assert.deepEqual(errors, [])
  console.log('只读权限、刷新失败不重放与登录跳转通过')
} finally {
  await browser?.close()
  await server.close()
}
