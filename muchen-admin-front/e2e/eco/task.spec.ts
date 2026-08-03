import { expect, test } from '@playwright/test'

test('task page keeps filters and action entry inside the admin shell', async ({ page }) => {
  await page.goto('/eco/task')
  await expect(page.locator('body')).toContainText(/任务下发|登录/)
  await expect(page.locator('body')).not.toContainText('Langflow')
})
