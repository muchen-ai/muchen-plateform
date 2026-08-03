import { test as setup, expect } from '@playwright/test'
import fs from 'node:fs/promises'

const authFile = 'e2e/.auth/admin.json'

setup('authenticate eco administrator', async ({ page }) => {
  const username = process.env.ECO_E2E_ADMIN_USERNAME
  const password = process.env.ECO_E2E_ADMIN_PASSWORD
  setup.skip(!username || !password, '设置 ECO_E2E_ADMIN_USERNAME/ECO_E2E_ADMIN_PASSWORD 后运行')
  await page.goto('/login')
  await page.getByRole('textbox').nth(0).fill(username!)
  await page.getByRole('textbox').nth(1).fill(password!)
  await page.getByRole('button', { name: /登录|Sign in/ }).click()
  await expect(page).not.toHaveURL(/login/)
  await fs.mkdir('e2e/.auth', { recursive: true })
  await page.context().storageState({ path: authFile })
})
