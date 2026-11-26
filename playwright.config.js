// @ts-check
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  // Run tests one by one
  fullyParallel: false,
  workers: 1,

  // Give each test 60 seconds
  timeout: 60000,

  // Fail the build if test.only is accidentally used in CI
  forbidOnly: !!process.env.CI,

  // Retry failed tests only on CI
  retries: process.env.CI ? 2 : 0,

  // Generate HTML report
  reporter: 'html',

  use: {
    // Capture trace when a test is retried
    trace: 'on-first-retry',

    // Slow down actions so browser automation is visible
    launchOptions: {
      slowMo: 300,
    },
  },

  // Browser projects
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
