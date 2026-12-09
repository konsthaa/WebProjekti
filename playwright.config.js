import {defineConfig, devices} from '@playwright/test';
import process from 'node:process';

const appOrigin = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: appOrigin,
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command:
      'npm run dev:client -- --host 127.0.0.1 --port 4173 --strictPort',
    url: appOrigin,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
    env: {
      ...process.env,
      VITE_SUPABASE_URL: `${appOrigin}/mock-supabase`,
      VITE_SUPABASE_ANON_KEY: 'playwright-mock-anon-key',
      VITE_USE_DEV_DB: 'false',
    },
  },
});
