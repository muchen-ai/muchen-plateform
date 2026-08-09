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

const reportMenu = {
  id: 7030,
  parentId: 0,
  name: '我的填报',
  path: 'eco/report',
  component: 'eco/report/index',
  componentName: 'EcoReport',
  visible: true,
  keepAlive: true,
  alwaysShow: true,
  icon: 'ep:edit-pen',
  sort: 18,
  children: []
}

const taskMenu = {
  id: 7035,
  parentId: 0,
  name: '任务管理',
  path: 'eco/task',
  component: 'eco/task/index',
  componentName: 'EcoTask',
  visible: true,
  keepAlive: true,
  alwaysShow: true,
  icon: 'ep:promotion',
  sort: 18,
  children: []
}

const summaryMenu = {
  id: 7040,
  parentId: 0,
  name: '指标汇总',
  path: 'eco/summary',
  component: 'eco/summary/index',
  componentName: 'EcoSummary',
  visible: true,
  keepAlive: true,
  alwaysShow: true,
  icon: 'ep:data-analysis',
  sort: 19,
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

async function mockEcoApis(page: Page, responsibilityPreview = previewPayload) {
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
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { user: { id: 1, avatar: '', nickname: '系统管理员', deptId: 1 }, roles: ['super_admin'], permissions: ['eco:responsibility:query', 'eco:responsibility:import', 'eco:collection-plan:query', 'eco:collection-plan:manage', 'eco:collection-plan:generate', 'eco:task:query', 'eco:task:manage', 'eco:report:query', 'eco:report:save', 'eco:report:submit', 'eco:report:attachment', 'eco:summary:query', 'eco:summary:recompute', 'eco:summary:export'], menus: [responsibilityMenu, collectionPlanMenu, taskMenu, reportMenu, summaryMenu] } }) })
    }
    if (path.startsWith('/system/dict/')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: [] }) })
    }
    if (path === '/eco/responsibility/page') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { list: [{ id: 1, topicName: '宏观经济', sourceDeptName: '市统计局', primaryIndicatorName: '地区生产总值', secondaryIndicatorName: '本期值', sourceType: 'MANUAL', updateRule: '季度', configStatus: 'READY' }], total: 1 } }) })
    }
    if (path === '/eco/responsibility/import-preview-file' || path === '/eco/responsibility/import-preview') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: responsibilityPreview }) })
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
    if (path === '/eco/mobile/report/my-task-page') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { list: [{ id: 101, periodValue: '2026-06', deptId: 1, status: 10 }], total: 1 } }) })
    }
    if (path === '/eco/mobile/report/get') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { task: { id: 101, status: 10 }, fields: [{ id: 11, indicatorName: '地区生产总值', indicatorCode: 'GDP', unit: '亿元', required: true, dataType: 'DECIMAL' }], reports: [], attachments: [] } }) })
    }
    if (path === '/eco/report/intake/preview') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { taskId: 101, totalRows: 1, validRows: 1, valid: true, rows: [{ taskFieldId: 11, indicatorName: '地区生产总值', indicatorCode: 'GDP', unit: '亿元', value: '123.4', forecastValue: '', note: '' }], errors: [] } }) })
    }
    if (path === '/eco/report/intake-file/preview') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { taskId: 101, totalRows: 1, validRows: 1, valid: true, rows: [{ taskFieldId: 11, indicatorName: '地区生产总值', indicatorCode: 'GDP', unit: '亿元', value: '123.4', forecastValue: '', note: '' }], errors: [] } }) })
    }
    if (path === '/eco/report/intake/confirm') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: true }) })
    }
    if (path === '/eco/template/page') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 0,
          data: {
            list: [
              { id: 1, name: '宏观经济月度报表', frequency: 'month', status: 0 },
              { id: 2, name: '季度经济运行报表', frequency: 'quarter', status: 0 },
              { id: 3, name: '已停用月度报表', frequency: 'month', status: 1 },
              { id: 4, name: '每日运行监测表', frequency: 'day', status: 0 },
              { id: 5, name: '半年度经济运行报表', frequency: 'half-year', status: 0 }
            ],
            total: 5
          }
        })
      })
    }
    if (path === '/system/dept/simple-list') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: [{ id: 1, name: '市统计局', status: 0 }] }) })
    }
    if (path === '/eco/task/page') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: { list: [], total: 0 } }) })
    }
    if (path === '/eco/summary/list') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: [{ id: 1, templateId: 1, periodValue: '2026-06', indicatorCode: 'GDP', indicatorName: '地区生产总值', unit: '亿元', aggregateRule: 'SUM', value: 1258.4, filledCount: 2, totalCount: 2, missingDepts: '' }] }) })
    }
    if (path === '/eco/summary/recompute') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ code: 0, data: true }) })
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

  test('预览存在错误行时仍可导入已通过校验的责任项', async ({ page }) => {
    await mockEcoApis(page, {
      ...previewPayload,
      total: 2,
      errorCount: 1,
      errors: [{ rowNumber: 4, deptName: '市统计局', primaryIndicatorName: '宏观经济', message: '导入批次内责任项重复' }]
    })
    await page.goto('/login')
    await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
    await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
    await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
    await page.waitForTimeout(300)
    await page.goto('/eco/responsibility')

    await page.getByRole('button', { name: '导入责任清单' }).click()
    await page.locator('input[type="file"]').setInputFiles({
      name: '责任清单.xlsx',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      buffer: Buffer.from('e2e-fixture')
    })
    await page.getByRole('button', { name: '预览' }).click()
    await expect(page.getByText('错误 1')).toBeVisible()
    await expect(page.getByText('存在 1 行错误，本次将导入 1 条有效责任项。')).toBeVisible()
    await page.locator('textarea').fill('{"市统计局":1}')
    await expect(page.getByRole('button', { name: '确认导入' })).toBeEnabled()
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
    const planDialog = page.locator('.el-dialog').filter({ hasText: '新增采集规则' })
    await expect(planDialog.getByText('新增采集规则', { exact: true })).toBeVisible()
    await planDialog.locator('.el-select').first().click()
    await expect(page.getByText('市统计局 · 地区生产总值 · 本期值', { exact: true })).toBeVisible()
    await page.getByText('市统计局 · 地区生产总值 · 本期值', { exact: true }).click()
    await page.getByRole('button', { name: '保存', exact: true }).click()
    await expect(page.getByText('采集规则已保存', { exact: true })).toBeVisible()

    await page.getByRole('button', { name: '生成本期任务' }).click()
    const generateDialog = page.locator('.el-dialog').filter({ hasText: '生成本期任务' })
    await expect(generateDialog.getByText('生成本期任务', { exact: true })).toBeVisible()
    await generateDialog.locator('.el-select').nth(1).click()
    await page.getByText('季度', { exact: true }).last().click()
    await generateDialog.locator('.el-select').first().click()
    await page.getByText('季度经济运行报表 · 季度', { exact: true }).click()
    await generateDialog.getByPlaceholder('例如 2026-08-09、2026-06、2026-Q3、2026-H2').fill('2026-Q3')
    const deadlineInput = generateDialog.locator('.el-date-editor input')
    await deadlineInput.fill('2026-10-15 18:00:00')
    await deadlineInput.press('Enter')
    await page.getByRole('button', { name: '生成', exact: true }).last().click()
    await expect(page.getByText('已生成 1 个任务，跳过 0 个重复任务', { exact: true })).toBeVisible()
    await expect(generateDialog).toBeHidden()
    await page.screenshot({ path: 'test-results/collection-plan-generated.png', fullPage: true })
  })

  test('采集计划支持每日和半年度责任项的任务生成', async ({ page }) => {
    await mockEcoApis(page)
    await page.goto('/login')
    await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
    await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
    await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
    await page.waitForTimeout(300)
    await page.goto('/eco/collection-plan')

    await page.getByRole('button', { name: '生成本期任务' }).click()
    const generateDialog = page.locator('.el-dialog').filter({ hasText: '生成本期任务' })
    await generateDialog.locator('.el-select').nth(1).click()
    await expect(page.getByText('每天', { exact: true }).last()).toBeVisible()
    await expect(page.getByText('半年度', { exact: true }).last()).toBeVisible()
  })

  test('管理员可手动下发每日和半年度任务', async ({ page }) => {
    await mockEcoApis(page)
    await page.goto('/login')
    await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
    await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
    await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
    await page.waitForTimeout(300)
    await page.goto('/eco/task')

    await page.getByRole('button', { name: '下发任务' }).click()
    const taskDialog = page.locator('.el-dialog').filter({ hasText: '下发填报任务' })
    await taskDialog.locator('.el-select').nth(2).click()
    await expect(page.getByText('每天', { exact: true }).last()).toBeVisible()
    await expect(page.getByText('半年度', { exact: true }).last()).toBeVisible()
    await page.screenshot({ path: 'test-results/task-frequency-options.png', fullPage: true })
  })

  test('生成任务时按周期选择启用报表模板', async ({ page }) => {
    await mockEcoApis(page)
    await page.goto('/login')
    await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
    await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
    await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
    await page.waitForTimeout(300)
    await page.goto('/eco/collection-plan')

    await page.getByRole('button', { name: '生成本期任务' }).click()
    const generateDialog = page.locator('.el-dialog').filter({ hasText: '生成本期任务' })
    await generateDialog.locator('.el-select').nth(1).click()
    await page.getByText('月度', { exact: true }).last().click()
    await generateDialog.locator('.el-select').first().click()
    await page.getByText('宏观经济月度报表 · 月度', { exact: true }).click()
    await expect(generateDialog.getByText('宏观经济月度报表 · 月度', { exact: true })).toBeVisible()
    await expect(page.getByText('已停用月度报表', { exact: true })).toHaveCount(0)
  })

  test('管理员可以预览并确认批量填报数据', async ({ page }) => {
    await mockEcoApis(page)
    await page.goto('/login')
    await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
    await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
    await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
    await page.waitForTimeout(300)
    await page.goto('/eco/report')

    await expect(page.getByText('选择填报任务', { exact: true })).toBeVisible()
    await page.locator('.el-select').first().click({ force: true })
    await page.getByText('任务 #101 · 2026-06 · 部门 1 · 已下发', { exact: true }).click()
    await expect(page.getByText('地区生产总值', { exact: true })).toBeVisible()

    await page.getByRole('button', { name: '批量导入' }).click()
    await expect(page.getByText('批量导入填报数据', { exact: true })).toBeVisible()
    await page.locator('.el-dialog textarea').fill('{"rows":[{"taskFieldId":11,"value":"123.4"}]}')
    await page.getByRole('button', { name: '预览', exact: true }).click()
    await expect(page.getByText('可写入 1')).toBeVisible()
    await page.getByRole('button', { name: '确认写入草稿', exact: true }).click()
    await expect(page.getByText('确认将预览通过的数据写入当前任务草稿？')).toBeVisible()
    await page.getByRole('button', { name: '确定', exact: true }).click()
    await expect(page.getByText('批量数据已写入草稿', { exact: true })).toBeVisible()
    await page.screenshot({ path: 'test-results/report-intake-confirmed.png', fullPage: true })
  })

  test('管理员可以从 JSON 文件预览批量填报数据', async ({ page }) => {
    await mockEcoApis(page)
    await page.goto('/login')
    await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
    await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
    await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
    await page.waitForTimeout(300)
    await page.goto('/eco/report')
    await page.locator('.el-select').first().click({ force: true })
    await page.getByText('任务 #101 · 2026-06 · 部门 1 · 已下发', { exact: true }).click()
    await page.getByRole('button', { name: '批量导入' }).click()
    await page.locator('.el-dialog input[type="file"]').setInputFiles({
      name: 'report.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"rows":[{"taskFieldId":11,"value":"123.4"}]}')
    })
    await page.getByRole('button', { name: '预览', exact: true }).click()
    await expect(page.getByText('可写入 1')).toBeVisible()
    await expect(page.getByRole('button', { name: '确认写入草稿', exact: true })).toBeEnabled()
  })

  test('管理员可以查询并重新计算当前期次指标汇总', async ({ page }) => {
    await mockEcoApis(page)
    await page.goto('/login')
    await page.locator('input[placeholder="请输入用户名"]').first().fill('xinxingAdmin')
    await page.locator('input[placeholder="请输入密码"][type="password"]').first().fill('demo-password')
    await page.getByRole('button', { name: /登录|Sign in/ }).first().click()
    await page.waitForTimeout(300)
    await page.goto('/eco/summary')

    await expect(page.getByText('指标汇总结果', { exact: true })).toBeVisible()
    await page.locator('.el-select').first().click({ force: true })
    await page.getByText('宏观经济月度报表 · 月度', { exact: true }).click()
    await page.getByPlaceholder('如 2026-06').fill('2026-06')
    await page.getByRole('button', { name: '查询', exact: true }).click()
    await expect(page.getByRole('cell', { name: '地区生产总值' })).toBeVisible()
    await expect(page.getByRole('cell', { name: '1258.4' })).toBeVisible()

    await page.getByRole('button', { name: '重新计算', exact: true }).click()
    await expect(page.getByText('确认重新计算当前期次汇总？')).toBeVisible()
    await page.getByRole('button', { name: '确定', exact: true }).click()
    await expect(page.getByText('汇总已重新计算', { exact: true })).toBeVisible()
    await page.screenshot({ path: 'test-results/summary-recomputed.png', fullPage: true })
  })
})
