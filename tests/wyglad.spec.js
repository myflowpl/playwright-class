import { test, expect } from '@playwright/test';

test('karta książki wygląda jak wzorzec', async ({ page }) => {
  await page.goto('/');

  // 1. karta jednej książki
  const karta = page.getByRole('listitem').filter({ hasText: 'Trzy klucze' });

  // 2. porównanie ze wzorcem
  await expect(karta).toHaveScreenshot('karta-trzy-klucze.png');
});

test.fixme('potwierdzenie zamówienia wygląda jak wzorzec', async ({ page }) => {
  // zamówienie jak w P5: koszyk, dane, płatność, regulamin
  await page.goto('/');
  await page.getByRole('button', { name: 'Dodaj do koszyka' }).first().click();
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

  // 1. czekamy na numer zamówienia
  await expect(page.getByTestId('order-number')).toBeVisible();

  // 2. zrzut całej strony z maską na numerze
  await expect(page).toHaveScreenshot('potwierdzenie.png', {
    mask: [page.getByText('Numer zamówienia')],
  });
});
