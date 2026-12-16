import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const BASE = `http://127.0.0.1:${String(PORT)}/soroe/`;
const WORKERS = 4;
const TEST_TIMEOUT_MS = 90_000;
const LARGE_DAT = /largeDat\.spec\.ts/;
const BASE_PROJECTS = ['chromium', 'firefox', 'webkit', 'mobile-320'];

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
    {
      name: 'chromium',
      testIgnore: LARGE_DAT,
      use: { ...devices['Desktop Chrome'], deviceScaleFactor: 2 }
    },
    { name: 'firefox', testIgnore: LARGE_DAT, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testIgnore: LARGE_DAT, use: { ...devices['Desktop Safari'] } },
    {
      name: 'mobile-320',
      testIgnore: LARGE_DAT,
      use: { ...devices['Pixel 7'], viewport: { width: 320, height: 640 } }
    },
    {
      name: 'large-chromium',
      testMatch: LARGE_DAT,
      workers: 1,
      dependencies: BASE_PROJECTS,
      use: { ...devices['Desktop Chrome'] }
    },
    {
      name: 'large-firefox',
      testMatch: LARGE_DAT,
      workers: 1,
      dependencies: ['large-chromium'],
      use: { ...devices['Desktop Firefox'] }
    },
    {
      name: 'large-webkit',
      testMatch: LARGE_DAT,
      workers: 1,
      dependencies: ['large-firefox'],
      use: { ...devices['Desktop Safari'] }
    }
  ],
  webServer: {
    command: 'pnpm preview',
    url: BASE,
    reuseExistingServer: false,
    timeout: 60_000
  }
});
