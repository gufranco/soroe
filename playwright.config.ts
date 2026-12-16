import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const BASE = `http://127.0.0.1:${String(PORT)}/soroe/`;
const WORKERS = 4;
const TEST_TIMEOUT_MS = 90_000;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: WORKERS,
  timeout: TEST_TIMEOUT_MS,
  forbidOnly: true,
  retries: 0,
  reporter: [['list'], ['github']],
  use: { baseURL: BASE, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], deviceScaleFactor: 2 } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    {
      name: 'mobile-320',
      use: { ...devices['Pixel 7'], viewport: { width: 320, height: 640 } }
    }
  ],
  webServer: {
    command: 'pnpm preview',
    url: BASE,
    reuseExistingServer: false,
    timeout: 60_000
  }
});
