import { expect, test } from '@playwright/test'

test('汇总页面使用统一管理端文案', async ({ page }) => {
  await page.goto('/eco/summary')
  await expect(page.locator('body')).toContainText(/指标汇总|登录/)
  await expect(page.locator('body')).not.toContainText('Langflow')
})
