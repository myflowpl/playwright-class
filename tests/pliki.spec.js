import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test.describe('administrator', () => {
  test.use({ storageState: '.auth/admin.json' });

  test('import CSV dodaje wszystkie książki', async ({ page }) => {
    await page.goto('/admin.html');

    // 2. wgraj plik CSV do pola
    await page.getByLabel('Plik CSV').setInputFiles('tests/dane/ksiazki.csv');

    // 3. importuj
    await page.getByRole('button', { name: 'Importuj' }).click();

    // 4. zaimportowano trzy książki
    await expect(page.getByText('Zaimportowano książek: 3')).toBeVisible();
  });
});

test('faktura do pobrania po zamówieniu', async ({ page }) => {
  // zamówienie jak w P5: koszyk, dane, płatność, regulamin
  await page.goto('/');
  await page.getByRole('listitem').filter({ hasText: 'Trzy klucze' }).getByRole('button', { name: 'Dodaj do koszyka' }).click();
  await page.goto('/zamowienie.html');
  await page.getByRole('textbox', { name: 'Imię i nazwisko' }).fill('Ola Klient');
  await page.getByRole('textbox', { name: 'E-mail' }).fill('klient@ksiegarnia.example');
  await page.getByRole('textbox', { name: 'Ulica i numer' }).fill('Książkowa 1');
  await page.getByRole('textbox', { name: 'Kod pocztowy' }).fill('30-001');
  await page.getByRole('textbox', { name: 'Miasto' }).fill('Kraków');
  const platnosc = page.getByTitle('Płatność kartą').contentFrame();
  await platnosc.getByRole('textbox', { name: 'Numer karty' }).fill('4242 4242 4242 4242');
  await platnosc.getByRole('button', { name: 'Zapłać' }).click();
  await expect(page.getByTestId('payment-status')).toHaveText('Płatność: potwierdzona');
  await page.getByRole('checkbox', { name: 'Akceptuję regulamin' }).check();
  await page.getByRole('button', { name: 'Zamawiam' }).click();

  // 1. obietnica pobrania PRZED kliknięciem
  const pobieranie = page.waitForEvent('download');

  // 2. klik w link faktury
  await page.getByRole('link', { name: 'Pobierz fakturę' }).click();

  // 3. odbierz pobrany plik
  const faktura = await pobieranie;

  // 4. nazwa pliku z numerem zamówienia
  expect(faktura.suggestedFilename()).toMatch(/^faktura-ZAM-\d+\.txt$/);

  const tresc = await readFile(await faktura.path(), 'utf8');
  expect(tresc).toContain('Faktura do zamówienia ZAM-');
  expect(tresc).toContain('Trzy klucze x 1 = 38.50 zł');
});
