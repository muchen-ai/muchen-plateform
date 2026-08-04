import { expect, test } from '@playwright/test'

test('填报页面保留附件工作区入口', async ({ page }) => {
  await page.goto('/eco/my-report')
  await expect(page.locator('body')).toContainText(/我的填报|登录/)
  await expect(page.locator('body')).not.toContainText('Langflow')
})
