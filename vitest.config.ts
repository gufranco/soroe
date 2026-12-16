import { playwright } from '@vitest/browser-playwright';
import { defineConfig, mergeConfig } from 'vitest/config';

import viteConfig from './vite.config.ts';

const DELIBERATE_LOG = 'browserDeps logs this on purpose';

export default mergeConfig(
  viteConfig,
  defineConfig({
    optimizeDeps: {
      include: ['zod']
    },
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'unit',
            include: [
              'src/dat/**/*.test.ts',
              'src/i18n/**/*.test.ts',
              'src/logging/**/*.test.ts',
              'src/settings/**/*.test.ts'
            ],
            environment: 'node'
          }
        },
        {
          extends: true,
          test: {
            name: 'browser',
            include: ['src/ui/**/*.test.ts', 'src/worker/**/*.test.ts', 'src/main.test.ts'],
            browser: {
              enabled: true,
              headless: true,
              provider: playwright(),
              instances: [{ browser: 'chromium' }]
            }
          }
        }
      ],
      onUnhandledError: (error) => (error.message.includes(DELIBERATE_LOG) ? false : undefined),
      onConsoleLog: (log) => (log.includes(DELIBERATE_LOG) ? false : undefined),
      coverage: {
        provider: 'v8',
        include: ['src/**/*.ts'],
        exclude: ['src/**/*.d.ts', 'src/**/*.test.ts', 'src/**/*.spec.ts'],
        reporter: ['text', 'json-summary'],
        thresholds: {
          perFile: true,
          lines: 100,
          functions: 100,
          branches: 100,
          statements: 100
        }
      }
    }
  })
);
