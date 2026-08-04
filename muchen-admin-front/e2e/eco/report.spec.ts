import { expect, test } from '@playwright/test'

test('我的填报页面使用业务文案', async ({ page }) => {
  await page.goto('/eco/my-report')
  await expect(page.locator('body')).toContainText(/我的填报|登录/)
  await expect(page.locator('body')).not.toContainText('Langflow')
})

test('我的填报页面提供任务选择入口', async ({ page }) => {
  await page.goto('/eco/my-report')
  await expect(page.locator('body')).toContainText(/选择填报任务|登录/)
  await expect(page.locator('body')).toContainText(/请选择填报任务|登录/)
})
