import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  const dashboardMenu = [
    {
      id: 1,
      parentId: 0,
      name: '区域智能问数',
      path: '/eco/dashboard',
      component: 'eco/dashboard/index',
      componentName: 'EcoDashboard',
      visible: true,
      keepAlive: true,
      alwaysShow: false
    }
  ]
  await page.route('**/admin-api/**', async (route) => {
    const path = new URL(route.request().url()).pathname.replace(/^.*\/admin-api/, '')
    if (path === '/system/auth/login') {
      return route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ code: 0, data: { accessToken: 'eco-e2e-token', refreshToken: 'eco-e2e-refresh' } })
      })
    }
    if (path === '/system/tenant/get-id-by-name') {
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ code: 0, data: 1 }) })
    }
    if (path === '/system/tenant/get-by-website') {
      return route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ code: 0, data: { id: 1, name: '区域智能问数' } })
      })
    }
    if (path === '/system/auth/get-permission-info') {
      return route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          code: 0,
          data: {
            user: { id: 1, nickname: '验收管理员', avatar: '', deptId: 1 },
            roles: ['super_admin'],
            permissions: ['*:*:*'],
            menus: dashboardMenu
          }
        })
      })
    }
    if (path.startsWith('/system/dict/')) {
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ code: 0, data: [] }) })
    }
    if (path === '/eco/mobile/overview') {
      return route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          code: 0,
          data: {
            periodValue: '2026-06',
            indicatorCount: 41,
            departmentCount: 16,
            taskCount: 16,
            submittedTaskCount: 11,
            completionRate: '68.75%',
            insight: '当前期次已汇总 41 项指标，填报完成率 68.75%。',
            headlineIndicators: [
              { id: 1, name: '地区生产总值', code: 'GDP', unit: '亿元', deptName: '区统计局' }
            ],
            departments: [{ id: 1, name: '区发展改革委', taskCount: 1, submittedTaskCount: 1, completionRate: '100.00%' }]
          }
        })
      })
    }
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ code: 0, data: null })
    })
  })

  await page.goto('/login')
  await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
  await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
  await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
  await page.waitForURL((url) => !url.pathname.includes('/login'))
  await page.goto('/eco/dashboard')
})

test('区域智能问数展示完整业务闭环', async ({ page }) => {
  await expect(page.getByRole('heading', { name: '区域智能问数' })).toBeVisible()
  await expect(page.getByLabel('期次')).toBeVisible()
  await expect(page.getByRole('heading', { name: '经济运行概览' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '智能研判中心' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '知识证据链' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '需核验事项' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '从采集到成文' })).toBeVisible()
})

test('智能研判中心将数字人放在右侧并展示可溯源回答', async ({ page }) => {
  const center = page.getByTestId('intelligence-center')
  await expect(center.getByAltText('区域经济数字分析员')).toBeVisible()
  await expect(center.getByText('本期有哪些需要核验的指标？')).toBeVisible()
  await expect(center.getByText('基于以下证据进行研判')).toBeVisible()
  await expect(center.getByPlaceholder('向区域智能问数提问')).toBeVisible()

  const analystBox = await center.getByAltText('区域经济数字分析员').boundingBox()
  const answerBox = await center.getByTestId('analysis-workspace').boundingBox()
  expect(analystBox).not.toBeNull()
  expect(answerBox).not.toBeNull()
  expect(analystBox!.x).toBeGreaterThan(answerBox!.x)
})

test('1920×1080 下大屏完整显示且没有横向滚动', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 })
  await page.reload()
  const layout = page.getByTestId('decision-dashboard')
  await expect(layout).toBeVisible()
  const metrics = await page.evaluate(() => ({
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    dashboardBottom: document.querySelector<HTMLElement>('[data-testid="decision-dashboard"]')?.getBoundingClientRect().bottom ?? 0
  }))
  expect(metrics.horizontalOverflow).toBe(false)
  expect(metrics.dashboardBottom).toBeLessThanOrEqual(1080)
  await page.screenshot({ path: 'test-results/eco-dashboard-1920x1080.png', fullPage: false })
})
