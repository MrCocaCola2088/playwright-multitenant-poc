import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: process.env.BASE_URL || 'https://demo.humanevolution.online', // Replace with your multi-tenant SaaS
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    // Setup projects that produce storageState for each tenant
    {
      name: 'setup-tenant-a',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'setup-tenant-b',
      testMatch: /auth\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'tenant-a',
      dependencies: ['setup-tenant-a'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/tenant-a.json',
      },
    },
    {
      name: 'tenant-b',
      dependencies: ['setup-tenant-b'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/tenant-b.json',
      },
    },
  ],
});
