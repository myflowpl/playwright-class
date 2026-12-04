import { test, expect } from '@playwright/test';

test('konto bez logowania przekierowuje do logowania', async ({ page }) => {
  // 1. bez sesji strona konta odsyła do logowania
  await page.goto('/konto.html');
  await expect(page).toHaveURL(/logowanie\.html/);
});

test.describe('zalogowany klient', () => {
  test.use({ storageState: '.auth/klient.json' });

  test('klient widzi swoje konto', async ({ page }) => {
    await page.goto('/konto.html');
    await expect(page.getByText('Zalogowano jako: Ola Klient')).toBeVisible();
  });
});
