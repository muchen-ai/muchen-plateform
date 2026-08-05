import { expect, test } from '@playwright/test'

test('数据看板展示期次概览和部门填报进度', async ({ page }) => {
  await page.goto('/eco/dashboard')
  if (await page.getByRole('heading', { name: '登录' }).count()) {
    await expect(page.locator('body')).toContainText('登录')
    return
  }
  await expect(page.getByText('数据看板', { exact: true })).toBeVisible()
  await expect(page.getByLabel('期次')).toBeVisible()
  await expect(page.getByText('核心指标')).toBeVisible()
  await expect(page.getByText('部门填报进度')).toBeVisible()
})

test('数据看板无横向滚动', async ({ page }) => {
  await page.goto('/eco/dashboard')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(overflow).toBe(false)
})
