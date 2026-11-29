import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: 'http://localhost:4322/kochbuch/', ...devices['Pixel 7'] },
  projects: [{ name: 'chromium-mobil', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'npm run build && npx astro preview --port 4322',
    url: 'http://localhost:4322/kochbuch/',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
