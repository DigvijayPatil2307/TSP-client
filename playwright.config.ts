import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  workers: 2,
  testDir: './test/browser',
  globalSetup: './test/browser/start-client.ts',
  use: {
    ...devices['Desktop Chrome'],
    channel: process.platform === 'win32' ? 'msedge' : undefined,
    baseURL: 'http://127.0.0.1:5182',
  },
});