// Konfiguracja Playwright dla aplikacji Wyprawa.
// Dokumentacja: https://playwright.dev/docs/test-configuration
import { defineConfig, devices } from '@playwright/test';

// BASE_URL wskazuje już uruchomioną Wyprawę (np. z usterką, scripts/usterki.mjs); bez niej Playwright sam uruchamia aplikację.
const BASE_URL = process.env.BASE_URL;

export default defineConfig({
  testDir: './tests',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  webServer: BASE_URL
    ? undefined
    : {
        command: 'npm run app',
        url: 'http://localhost:3000',
        reuseExistingServer: true,
      },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
