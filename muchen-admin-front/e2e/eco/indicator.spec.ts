import { test, expect } from '@playwright/test'

test.describe('区域指标管理', () => {
  test('管理员可以打开指标管理并看到标准空态或列表', async ({ page }) => {
    await page.goto('/eco/indicator')
    await expect(page.getByText('指标管理')).toBeVisible()
    await expect(page.getByRole('button', { name: '新增' })).toBeVisible()
    await expect(page.locator('.el-table')).toBeVisible()
  })

  test('页面不出现横向滚动', async ({ page }) => {
    await page.goto('/eco/indicator')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
    expect(overflow).toBe(false)
  })

  test('指标表单使用父指标和归属部门选择器', async ({ page }) => {
    await page.goto('/eco/indicator')
    const createButton = page.getByRole('button', { name: '新增' })
    if (await createButton.count()) {
      await createButton.click()
      await expect(page.locator('body')).toContainText('选择父指标')
      await expect(page.locator('body')).toContainText('选择归属部门')
      await expect(page.locator('body')).not.toContainText('父指标 ID')
      await expect(page.locator('body')).not.toContainText('归属部门 ID')
    } else {
      await expect(page.locator('body')).toContainText('登录')
    }
  })
})
