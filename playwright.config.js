// Konfiguracja Playwright. Na start minimalna; w lekcji P7 dołożymy baseURL, webServer i inne przeglądarki.
// Dokumentacja: https://playwright.dev/docs/test-configuration
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // gdzie są testy (pliki *.spec.js)
  testDir: './tests',

  // raport: lista w terminalu + raport HTML (npx playwright show-report)
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'http://localhost:3000',
  },

  // w czym uruchamiamy testy
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
