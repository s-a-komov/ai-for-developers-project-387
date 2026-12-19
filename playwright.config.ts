import { defineConfig, devices } from '@playwright/test'

// В browser-verify включает trace и HTML-отчёт для каждого успешного прогона.
const verificationTrace = process.env.PLAYWRIGHT_TRACE === 'on'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // Vite dev server не выдерживает параллельные страницы в этом проекте:
  // два воркера одновременно зависают на `page.goto`, поэтому гоняем по одному.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: verificationTrace ? 0 : process.env.CI ? 2 : 0,
  reporter: verificationTrace
    ? [
        ['list'],
        ['html', { open: 'never', outputFolder: 'playwright-report' }],
      ]
    : 'list',
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: verificationTrace ? 'on' : 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'node server/index.ts',
      url: 'http://127.0.0.1:3000/api/owner',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 1000 },
    },
    {
      command:
        'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort',
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 1000 },
    },
  ],
})
