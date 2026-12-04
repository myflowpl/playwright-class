// Konfiguracja Playwright. Na start minimalna; w lekcji P7 dołożymy baseURL, webServer i inne przeglądarki.
// Dokumentacja: https://playwright.dev/docs/test-configuration
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // gdzie są testy (pliki *.spec.js)
  testDir: './tests',

  // testy z jednego pliku też idą równolegle; na serwerze CI dwa ponowienia, lokalnie żadnego
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  
  // raport: lista w terminalu + raport HTML (npx playwright show-report)
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'http://localhost:3000',
    // dowody, gdy test się wywali: zrzut, film i zapis przebiegu (trace) w test-results/
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  // Playwright sam uruchamia Księgarnię przed testami (albo używa już działającej)
  webServer: {
    command: 'npm run app',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
  },


  // w czym uruchamiamy testy
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.js/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, dependencies: ['setup'] },
  ],
});
