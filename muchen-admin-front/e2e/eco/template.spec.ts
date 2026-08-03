import { expect, test } from '@playwright/test'

test('template page keeps the standard admin shell', async ({ page }) => {
  await page.goto('/eco/template')
  await expect(page.locator('body')).toContainText(/报表模板|登录/)
  await expect(page.locator('body')).not.toContainText('Langflow')
})
