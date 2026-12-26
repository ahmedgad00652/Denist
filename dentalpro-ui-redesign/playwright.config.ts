import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 900_000,
  expect: { timeout: 30_000 },
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:8082',
    channel: 'chrome',
    trace: 'off',
    screenshot: 'off',
    video: 'off',
    actionTimeout: 20_000,
  },
});
