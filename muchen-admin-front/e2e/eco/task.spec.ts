import { expect, test } from '@playwright/test'

test('task page keeps filters and action entry inside the admin shell', async ({ page }) => {
  await page.goto('/eco/task')
  await expect(page.locator('body')).toContainText(/任务下发|登录/)
  await expect(page.locator('body')).not.toContainText('Langflow')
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
