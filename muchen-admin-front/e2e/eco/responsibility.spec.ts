import { expect, test, type Page } from '@playwright/test'

const responsibilityMenu = {
  id: 7010,
  parentId: 0,
  name: '责任清单',
  path: 'eco/responsibility',
  component: 'eco/responsibility/index',
  componentName: 'EcoResponsibility',
  visible: true,
  keepAlive: true,
  alwaysShow: true,
  icon: 'ep:list',
  sort: 15,
  children: []
}

const collectionPlanMenu = {
  id: 7020,
  parentId: 0,
  name: '采集计划',
  path: 'eco/collection-plan',
  component: 'eco/collection-plan/index',
  componentName: 'EcoCollectionPlan',
  visible: true,
  keepAlive: true,
  alwaysShow: true,
  icon: 'ep:calendar',
  sort: 17,
  children: []
}

const previewPayload = {
  total: 1,
  validCount: 1,
  errorCount: 0,
  validRows: [
    {
      topicName: '宏观经济',
      deptName: '市统计局',
      sourceDeptName: '市统计局',
      primaryIndicatorName: '地区生产总值',
      secondaryIndicatorName: '本期值',
      sourceType: 'MANUAL',
      updateRule: '季度',
      provisionMode: '填报'
    }
  ],
  errors: []
}

async function mockEcoApis(page: Page) {
  await page.route('**/admin-api/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname.replace(/^.*\/admin-api/, '')

    if (path === '/system/auth/login') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { accessToken: 'e2e-access', refreshToken: 'e2e-refresh' } }) })
    }
    if (path === '/system/tenant/get-id-by-name') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: 1 }) })
    }
    if (path === '/system/tenant/get-by-website') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { id: 1, name: '区域指标采集平台' } }) })
    }
    if (path === '/system/auth/get-permission-info') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { user: { id: 1, avatar: '', nickname: '系统管理员', deptId: 1 }, roles: ['super_admin'], permissions: ['eco:responsibility:query', 'eco:responsibility:import', 'eco:collection-plan:query', 'eco:collection-plan:manage', 'eco:collection-plan:generate'], menus: [responsibilityMenu, collectionPlanMenu] } }) })
    }
    if (path.startsWith('/system/dict/')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: [] }) })
    }
    if (path === '/eco/responsibility/page') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { list: [{ id: 1, topicName: '宏观经济', sourceDeptName: '市统计局', primaryIndicatorName: '地区生产总值', secondaryIndicatorName: '本期值', sourceType: 'MANUAL', updateRule: '季度', configStatus: 'READY' }], total: 1 } }) })
    }
    if (path === '/eco/responsibility/import-preview-file' || path === '/eco/responsibility/import-preview') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: previewPayload }) })
    }
    if (path === '/eco/responsibility/import-confirm') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: 1 }) })
    }
    if (path === '/eco/collection-plan/page') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 0,
          data: {
            list: [{
              id: 1,
              responsibilityId: 1,
              topicName: '宏观经济',
              sourceDeptName: '市统计局',
              primaryIndicatorName: '地区生产总值',
              frequency: 'quarter',
              triggerMode: 'CALENDAR',
              deadlineOffsetDays: 5,
              autoGenerate: true,
              status: 0
            }],
            total: 1
          }
        })
      })
    }
    if (path === '/eco/collection-plan/save') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: 1 }) })
    }
    if (path === '/eco/collection-plan/generate') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { generated: 1, skipped: 0, departmentCount: 1 } }) })
    }
    // Keep the browser test independent from a running Spring server. Layout and
    // dictionary requests are not part of this feature flow, so return the
    // standard success envelope instead of allowing them to hit localhost.
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ code: 0, data: request.method() === 'GET' ? [] : null })
    })
  })
}

test.describe('责任清单管理闭环', () => {
  test('管理员可以登录、查看责任目录并完成导入确认', async ({ page }) => {
    await mockEcoApis(page)
    await page.goto('/login')
    await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
    await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
    await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
    await page.waitForTimeout(300)
    await page.goto('/eco/responsibility')

    await expect(page.getByText('责任清单', { exact: true })).toBeVisible()
    await expect(page.getByText('宏观经济', { exact: true })).toBeVisible()
    await expect(page.getByText('市统计局', { exact: true })).toBeVisible()
    await expect(page.locator('#app').getByText('已配置', { exact: true }).first()).toBeVisible()

    await page.getByRole('button', { name: '导入责任清单' }).click()
    await expect(page.getByText('上传 Excel 后先预览，确认无误再导入。')).toBeVisible()
    await page.locator('input[type="file"]').setInputFiles({
      name: '责任清单.xlsx',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      buffer: Buffer.from('e2e-fixture')
    })
    await page.getByRole('button', { name: '预览' }).click()
    await expect(page.getByText('可导入 1')).toBeVisible()
    await page.locator('textarea').fill('{"市统计局":1}')
    await page.getByRole('button', { name: '确认导入' }).click()
    await expect(page.getByText('成功导入 1 条责任项')).toBeVisible()
    await page.screenshot({ path: 'test-results/responsibility-import-confirmed.png', fullPage: true })
  })

  test('责任清单页面在桌面端没有横向溢出', async ({ page }) => {
    await mockEcoApis(page)
    await page.goto('/login')
    await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
    await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
    await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
    await page.waitForTimeout(300)
    await page.goto('/eco/responsibility')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
    expect(overflow).toBe(false)
  })

  test('管理员可以配置采集规则并生成本期任务', async ({ page }) => {
    await mockEcoApis(page)
    await page.goto('/login')
    await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
    await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
    await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
    await page.waitForTimeout(300)
    await page.goto('/eco/collection-plan')

    await expect(page.getByText('采集计划', { exact: true })).toBeVisible()
    await expect(page.getByText('地区生产总值', { exact: true })).toBeVisible()
    await expect(page.getByRole('cell', { name: '季度' })).toBeVisible()

    await page.getByRole('button', { name: '新增规则' }).click()
    await expect(page.getByText('新增采集规则', { exact: true })).toBeVisible()
    await page.locator('.el-dialog input[type="number"]').first().fill('1')
    await page.getByRole('button', { name: '保存', exact: true }).click()
    await expect(page.getByText('采集规则已保存', { exact: true })).toBeVisible()

    await page.getByRole('button', { name: '生成本期任务' }).click()
    const generateDialog = page.locator('.el-dialog').filter({ hasText: '模板 ID' })
    await expect(generateDialog.getByText('生成本期任务', { exact: true })).toBeVisible()
    await generateDialog.locator('input[type="number"]').fill('1')
    await generateDialog.getByPlaceholder('例如 2026-06、2026-Q3').fill('2026-Q3')
    const deadlineInput = generateDialog.locator('.el-date-editor input')
    await deadlineInput.fill('2026-10-15 18:00:00')
    await deadlineInput.press('Enter')
    await page.getByRole('button', { name: '生成', exact: true }).last().click()
    await expect(page.getByText('已生成 1 个任务，跳过 0 个重复任务', { exact: true })).toBeVisible()
    await expect(generateDialog).toBeHidden()
    await page.screenshot({ path: 'test-results/collection-plan-generated.png', fullPage: true })
  })
})
