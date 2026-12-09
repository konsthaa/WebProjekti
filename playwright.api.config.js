import {defineConfig} from '@playwright/test';
import dotenv from 'dotenv';
import process from 'node:process';

dotenv.config({path: 'server/.env', quiet: true});

function getHost(value) {
  try {
    return new URL(value).host;
  } catch {
    return null;
  }
}

const devSupabaseHost = getHost(process.env.DEV_SUPABASE_URL);
const productionSupabaseHost = getHost(process.env.SUPABASE_URL);

if (!devSupabaseHost || !process.env.DEV_SUPABASE_ANON_KEY) {
  throw new Error(
    'Read-only API tests require DEV_SUPABASE_URL and DEV_SUPABASE_ANON_KEY in server/.env',
  );
}

if (devSupabaseHost === productionSupabaseHost) {
  throw new Error(
    'Read-only API tests require DEV_SUPABASE_URL to use a different Supabase project from SUPABASE_URL',
  );
}

const apiOrigin = 'http://127.0.0.1:3100';

export default defineConfig({
  testDir: './tests/api',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: apiOrigin,
  },
  webServer: {
    command: 'npm run dev:server',
    url: `${apiOrigin}/api/v1/health`,
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      ...process.env,
      PORT: '3100',
      USE_DEV_DB: 'true',
      DEV_SUPABASE_SERVICE_ROLE_KEY: '',
    },
  },
});
