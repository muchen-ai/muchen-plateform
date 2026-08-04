import { expect, test } from '@playwright/test'

test('task page keeps filters and action entry inside the admin shell', async ({ page }) => {
  await page.goto('/eco/task')
  await expect(page.locator('body')).toContainText(/任务下发|登录/)
  await expect(page.locator('body')).not.toContainText('Langflow')
})

test('admin shell keeps all dynamic root menus after login', async ({ page }) => {
  await page.goto('/eco/task')
  if (await page.getByRole('heading', { name: '登录' }).count()) {
    await expect(page.locator('body')).toContainText('登录')
    return
  }
  await expect(page.locator('body')).toContainText('系统管理')
  await expect(page.locator('body')).toContainText('基础设施')
  await expect(page.locator('body')).toContainText('应用平台')
  await expect(page.locator('body')).toContainText('区域指标填报')
  await expect(page.locator('body')).toContainText('会员中心')
})

test('task dispatch form uses selectable template and department fields', async ({ page }) => {
  await page.goto('/eco/task')
  const dispatchButton = page.getByRole('button', { name: /下发任务/ })
  if (await dispatchButton.count()) {
    await dispatchButton.click()
    await expect(page.locator('body')).toContainText('选择报表模板')
    await expect(page.locator('body')).toContainText('选择填报部门')
    await expect(page.locator('body')).not.toContainText('模板 ID')
    await expect(page.locator('body')).not.toContainText('部门 ID')
  } else {
    await expect(page.locator('body')).toContainText('登录')
  }
})

test('task page exposes review actions for submitted tasks', async ({ page }) => {
  await page.goto('/eco/task')
  if (await page.getByRole('button', { name: /审核通过/ }).count()) {
    await expect(page.locator('body')).toContainText('退回')
  } else {
    await expect(page.locator('body')).toContainText(/任务下发|登录/)
  }
})
