import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: '.',
  outputDir: '../node_modules/.cache/playwright',
  testMatch: '**/*.spec.ts',
  workers: 1,
  timeout: 60000,
  use: { baseURL: process.env.SITE_URL || 'http://localhost:3000' },
})
