// Konfiguracja Playwright. Na start minimalna: adres Wyprawy (baseURL) i jej uruchamianie przez Playwrighta (webServer)
// dołożymy na szkoleniu. Dokumentacja: https://playwright.dev/docs/test-configuration
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // gdzie są testy
  testDir: './tests',

  // raport: lista w terminalu + raport HTML (npx playwright show-report)
  reporter: [['list'], ['html', { open: 'never' }]],

  // w czym uruchamiamy testy
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
