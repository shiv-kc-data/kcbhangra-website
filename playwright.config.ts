import { defineConfig, devices } from '@playwright/test';

// Default: test the local working copy via a throwaway static server.
// To test production instead: BASE_URL=https://kcbhangra.com npm test
const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
const useLocalServer = !process.env.BASE_URL;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: 0,
  reporter: 'line',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  webServer: useLocalServer
    ? {
        command: 'python3 -m http.server 4173 --bind 127.0.0.1',
        url: 'http://localhost:4173/index.html',
        reuseExistingServer: true,
        timeout: 15_000,
        stdout: 'ignore',
        stderr: 'ignore',
      }
    : undefined,
  projects: [
    { name: 'Desktop Chrome', use: { ...devices['Desktop Chrome'] } },
    { name: 'Mobile Safari',  use: { ...devices['iPhone 14'] } },
    { name: 'iPad',           use: { ...devices['iPad (gen 7)'] } },
  ],
});
