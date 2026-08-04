import { expect, test } from '@playwright/test'

test('template page keeps the standard admin shell', async ({ page }) => {
  await page.goto('/eco/template')
  await expect(page.locator('body')).toContainText(/报表模板|登录/)
  await expect(page.locator('body')).not.toContainText('Langflow')
})

test('template configuration uses department and indicator selectors', async ({ page }) => {
  await page.goto('/eco/template')
  const createButton = page.getByRole('button', { name: /新增模板/ })
  if (await createButton.count()) {
    await createButton.click()
    await expect(page.locator('body')).toContainText('选择制发部门')
    await expect(page.locator('body')).not.toContainText('制发部门 ID')
    await page.getByRole('button', { name: '取消' }).last().click()

    const fieldButton = page.getByRole('button', { name: '字段配置' }).first()
    if (await fieldButton.count()) {
      await fieldButton.click()
      await expect(page.locator('body')).toContainText('选择指标')
      await expect(page.locator('body')).not.toContainText('指标 ID')
    }
  } else {
    await expect(page.locator('body')).toContainText('登录')
  }
})
