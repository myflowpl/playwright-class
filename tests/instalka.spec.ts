// Test instalki: sprawdza komputer przed szkoleniem (Chromium, internet, Google Chrome). Przed szkoleniem można go usunąć.
import { test, expect } from '@playwright/test';

// 1. Przeglądarka Chromium startuje (bez internetu)
test('1. Chromium działa', async ({ page }) => {
  await page.setContent('<h1>Instalka</h1><button onclick="this.textContent = \'Kliknięto\'">Kliknij</button>');
  await page.getByRole('button', { name: 'Kliknij' }).click();
  await expect(page.getByRole('button')).toHaveText('Kliknięto');
});

// 2. Przeglądarka ma dostęp do internetu (proxy, firewall)
test('2. Internet działa', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  await expect(page).toHaveTitle(/Playwright/);
});

// 3. Playwright widzi zainstalowanego Google Chrome (opcjonalny: bez Chrome ten test nie przejdzie)
test('3. Google Chrome działa', async ({ playwright }) => {
  const browser = await playwright.chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  await page.setContent('<p>Chrome</p>');
  await expect(page.getByText('Chrome')).toBeVisible();
  await browser.close();
});
