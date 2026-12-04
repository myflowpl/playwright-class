import { test, expect } from '@playwright/test';
import { wait } from './helpers';

test('bledny kod pocztowy blokuje zamowienie', async ({ page }) => {

  await page.goto('/');

  await page.getByRole('button', { name: 'Dodaj do koszyka' }).first().click();

  await page.goto('/zamowienie.html');

  await page.getByRole('textbox', { name: 'Imię i nazwisko' }).fill('Ola Klient');
  await page.getByLabel('E-mail').fill('klient@ksiegarnia.example');
  await page.getByLabel('Ulica i numer').fill('Książkowa 1');
  await page.getByLabel('Kod pocztowy').fill('20333');
  await page.getByLabel('Miasto').fill('Kraków');

  await page.getByText('Paczkomat (10,00 zł)').check();
  await page.getByLabel('Akceptuję regulamin').check();

  await page.getByRole('button', { name: 'Zamawiam' }).click();

  await expect(page.getByText('Kod pocztowy ma format 00-000.')).toBeVisible();
  await expect(page.getByText('Zaakceptuj regulamin.')).toBeHidden();

});

test('zamówienie z płatnością kartą w ramce', {tag: '@smoke'}, async ({ page }) => {

  // koszyk z książką i strona zamówienia
  await test.step('koszyk z jedna książką', async () => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Dodaj do koszyka' }).first().click();
    await page.goto('/zamowienie.html');
  })

  // 1. dane klienta z poprawnym kodem pocztowym
  await test.step('dane klienta', async () => {
    await page.getByRole('textbox', { name: 'Imię i nazwisko' }).fill('Ola Klient');
    await page.getByRole('textbox', { name: 'E-mail' }).fill('klient@ksiegarnia.example');
    await page.getByRole('textbox', { name: 'Ulica i numer' }).fill('Książkowa 1');
    await page.getByRole('textbox', { name: 'Kod pocztowy' }).fill('30-001');
    await page.getByRole('textbox', { name: 'Miasto' }).fill('Kraków');
  });

  await test.step('płatnosć kartą w ramce', async () => {
    // 2. wejdź do ramki z płatnością
    const platnosc = page.getByTitle('Płatność kartą').contentFrame();

    // 3. zapłać kartą w ramce
    await platnosc.getByRole('textbox', { name: 'Numer karty' }).fill('4242 4242 4242 4242')
    await platnosc.getByRole('button', { name: 'Zapłać' }).click();
    await expect(platnosc.getByText('Płatność przyjęta.')).toBeVisible();

    // 4. strona poza ramką widzi potwierdzenie
    await expect(page.getByTestId('payment-status')).toHaveText('Płatność: potwierdzona');
  });

  await test.step('regulami i zalozenie zamowienia', async () => {
    // 5. regulamin, zamówienie i jego numer
    await page.getByRole('checkbox', { name: 'Akceptuję regulamin' }).check();
    await page.getByRole('button', { name: 'Zamawiam' }).click();

    await expect(page.getByTestId('order-number')).toHaveText(/ZAM-\d+/)
  });
});

test('regulamin otwiera się w nowej karcie', async ({ page }) => {
  // koszyk z książką i strona zamówienia
  await page.goto('/');
  await page.getByRole('button', { name: 'Dodaj do koszyka' }).first().click();
  await page.goto('/zamowienie.html');

  // 1. obietnica nowej karty PRZED kliknięciem, bez await
  const nowaKarta = page.waitForEvent('popup');

  // 2. klik otwiera nową kartę
  await page.getByRole('link', { name: 'regulamin' }).click();

  // 3. odbierz nową kartę
  const regulamin = await nowaKarta;

  // 4. tytuł i nagłówek nowej karty
  await expect(regulamin).toHaveTitle('Regulamin | Księgarnia');
  await expect(regulamin.getByRole('heading', { name: 'Regulamin sklepu' })).toBeVisible();
});
