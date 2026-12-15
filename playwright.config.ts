// Konfiguracja Playwright. Na start minimalna: adres Wyprawy (baseURL) i jej uruchamianie przez Playwrighta (webServer)
// dołożymy na szkoleniu. Dokumentacja: https://playwright.dev/docs/test-configuration
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // gdzie są testy
  testDir: './tests',

  // raport: lista w terminalu + raport HTML (npx playwright show-report)
  reporter: [['list'], ['html', { open: 'never' }]],

  // wspólne ustawienia testów: adres Wyprawy, który Playwright dokleja do page.goto('/...')
  use: {
    baseURL: 'http://localhost:3000',
  },

  // Playwright sam uruchamia Wyprawę przed testami, a gdy już działa (npm start), używa jej (na CI zawsze świeża)
  webServer: {
    command: 'npm start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },

  // w czym uruchamiamy testy
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    { 
      name: 'chromium', 
      use: { ...devices['Desktop Chrome'] } ,
      dependencies: ['setup'],
      // retries: 0,
      // grepInvert: /@flaky/
    },
    // { 
    //   name: 'chromium', 
    //   use: { ...devices['Desktop Chrome'] } ,
    //   retries: 3,
    //   grep: /@flaky/
    // },
  ],
});
