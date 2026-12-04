import { test as setup, expect } from '@playwright/test';

// logujemy się raz, przed wszystkimi testami, i zapisujemy sesję do pliku
setup('logowanie klienta', async ({ page }) => {
  // 2. zaloguj się formularzem jako klient
  await page.goto('/logowanie.html');
  await page.getByRole('textbox', { name: 'E-mail' }).fill('klient@ksiegarnia.example');
  await page.getByRole('textbox', { name: 'Hasło' }).fill('klient123');
  await page.getByRole('button', { name: 'Zaloguj' }).click();
  await expect(page).toHaveURL(/konto\.html/);

  // 3. zapisz sesję do pliku
  await page.context().storageState({ path: '.auth/klient.json' });
});

setup('logowanie administratora', async ({ page }) => {
  // 1. zaloguj się formularzem jako administrator
  await page.goto('/logowanie.html');
  await page.getByRole('textbox', { name: 'E-mail' }).fill('admin@ksiegarnia.example');
  await page.getByRole('textbox', { name: 'Hasło' }).fill('admin123');
  await page.getByRole('button', { name: 'Zaloguj' }).click();
  await expect(page).toHaveURL(/admin\.html/);

  // 2. zapisz sesję administratora do osobnego pliku
  await page.context().storageState({ path: '.auth/admin.json' });
});
