import { expect, test } from '@playwright/test'

test('我的填报页面使用业务文案', async ({ page }) => {
  await page.goto('/eco/report')
  await expect(page.locator('body')).toContainText(/我的填报|登录/)
  await expect(page.locator('body')).not.toContainText('Langflow')
})
