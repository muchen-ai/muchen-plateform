import { expect, test } from '@playwright/test'

test('MCP 管理页不暴露命令和路径输入', async ({ page }) => {
  await page.goto('/eco/mcp')
  await expect(page.locator('body')).toContainText(/MCP 服务|登录/)
  await expect(page.locator('body')).not.toContainText('命令路径')
  await expect(page.locator('input')).toHaveCount(0)
})
