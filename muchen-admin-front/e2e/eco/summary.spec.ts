import { expect, test } from '@playwright/test'

test('汇总页面使用统一管理端文案', async ({ page }) => {
  await page.goto('/eco/summary')
  await expect(page.locator('body')).toContainText(/指标汇总|登录/)
  await expect(page.locator('body')).not.toContainText('Langflow')
})

test('汇总页面使用可选的报表模板', async ({ page }) => {
  await page.goto('/eco/summary')
  if (await page.getByText('指标汇总结果').count()) {
    await expect(page.locator('body')).toContainText('选择报表模板')
    await expect(page.locator('body')).not.toContainText('模板 ID')
  } else {
    await expect(page.locator('body')).toContainText('登录')
  }
})
