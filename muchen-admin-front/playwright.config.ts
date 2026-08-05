import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results/eco',
  timeout: 30_000,
  use: {
    baseURL: process.env.ECO_E2E_BASE_URL || 'http://localhost:18080',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: process.env.ECO_E2E_EXECUTABLE_PATH
      ? { executablePath: process.env.ECO_E2E_EXECUTABLE_PATH }
      : undefined
  },
  projects: [
    { name: 'setup', testMatch: /.*auth\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'], storageState: 'e2e/.auth/admin.json' }, dependencies: ['setup'] }
  ]
})
