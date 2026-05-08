import { defineConfig } from '@playwright/test';

const studioPassword = process.env.STUDIO_PASSWORD ?? 'test123';

export default defineConfig({
  testDir: 'tests/e2e',
  use: {
    baseURL: 'http://localhost:3000',
    httpCredentials: {
      username: 'webifyd',
      password: studioPassword,
    },
  },
  webServer: {
    command: 'pnpm dev',
    env: {
      STUDIO_PASSWORD: studioPassword,
    },
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.005 } },
});
