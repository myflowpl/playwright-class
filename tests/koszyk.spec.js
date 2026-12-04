import { test, expect } from '@playwright/test';
import { KatalogPage } from '../pages/KatalogPage.js';
import { KoszykPage } from '../pages/KoszykPage.js';

test.describe('Koszyk', () => {
  test.beforeEach(async ({ page }) => {
    await page.request.post('/api/reset');
    await page.goto('/');
  });
  test('koszyk pokazuje dodane książki', async ({ page }) => {
    const katalog = new KatalogPage(page);
    await katalog.dodajDoKoszyka('Trzy klucze');
    await katalog.dodajDoKoszyka('Alibi z kawą');
    await page.goto('/koszyk.html');

    // 2. nagłówek widoczny, dwa przyciski „Usuń”
    await expect(page.getByRole('heading', { name: 'Koszyk' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Usuń' })).toHaveCount(2);

    // 3. książka w tabeli i suma
    await expect(page.getByRole('cell', { name: 'Trzy klucze' })).toBeVisible();
    await expect(page.getByTestId('cart-total')).toHaveText('71,50 zł');
  });

  test('zrzut koszyka', async ({ page }, testInfo) => {
    // koszyk z książką „Trzy klucze”
    const katalog = new KatalogPage(page);
    await katalog.dodajDoKoszyka('Trzy klucze');
    await page.goto('/koszyk.html');
    await expect(page.getByRole('cell', { name: 'Trzy klucze' })).toBeVisible();

    // 1. zrzut całej strony do pliku
    await page.screenshot({ path: testInfo.outputPath('koszyk.png'), fullPage: true });

    // 2. zrzut samego elementu
    await page.getByRole('table').screenshot({ path: testInfo.outputPath('tabela.png') });

    const zrzut = await page.getByRole('table').screenshot();
    await testInfo.attach('tabela koszyka', { body: zrzut, contentType: 'image/png' });
  });

  test('zmiana ilości przelicza sumę', async ({ page }) => {
    // koszyk z książką „Trzy klucze”
    await page.getByRole('listitem').filter({ hasText: 'Trzy klucze' }).getByRole('button', { name: 'Dodaj do koszyka' }).click();
    await page.goto('/koszyk.html');

    // 1. pole ilości w zmiennej, na start 1
    const ilosc = page.getByRole('spinbutton', { name: 'Ilość: Trzy klucze' });
    await expect(ilosc).toHaveValue('1');

    // 2. zmień ilość na 2 i wyjdź z pola
    await ilosc.fill('2');
    await ilosc.press('Tab');

    // 3. nowa ilość i nowa suma
    await expect(ilosc).toHaveValue('2');
    await expect(page.getByTestId('cart-total')).toHaveText('77,00 zł');
  });

  test('z koszyka przechodzimy do zamówienia', async ({ page }) => {
    // koszyk z książką
    await page.getByRole('button', { name: 'Dodaj do koszyka' }).first().click();
    await page.goto('/koszyk.html');

    // 1. przejdź do zamówienia i sprawdź adres
    await page.getByRole('link', { name: 'Przejdź do zamówienia' }).click();
    await expect(page).toHaveURL(/zamowienie\.html/);

    // 2. domyślna dostawa jest zaznaczona
    await expect(page.getByRole('radio', { name: 'Kurier' })).toBeChecked();

    // wróć do koszyka przyciskiem „Wstecz”
    await page.goBack();
    await expect(page).toHaveURL(/koszyk\.html/);
    await expect(page.getByRole('heading', { name: 'Koszyk' })).toBeVisible();
  });

  test('pusty koszyk nie prowadzi do zamówienia', async ({ page }) => {
    // pusty koszyk
    await page.goto('/koszyk.html');

    // 3. komunikat widoczny, linku do zamówienia i licznika 1 nie ma
    await expect(page.getByText('Koszyk jest pusty.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Przejdź do zamówienia' })).not.toBeVisible();
    await expect(page.getByTestId('cart-count')).not.toHaveText('1');
  });

  test('kod rabatowy obniża sumę o 10%', async ({ page }) => {
    const katalog = new KatalogPage(page);
    const koszyk = new KoszykPage(page);
    await katalog.dodajDoKoszyka('Trzy klucze');
    await katalog.naglowek.przejdzDoKoszyka();
    await koszyk.zastosujKod('CZYTAM10');

    // 2. trzy sprawdzenia, które nie przerywają testu
    await expect.soft(page.getByText('Rabat 10% naliczony.')).toBeVisible();
    await expect.soft(koszyk.suma).toHaveText('34,65 zł');
    await expect.soft(koszyk.naglowek.licznikKoszyka).toHaveText('1');
  });

  test('„Anuluj” w potwierdzeniu zostawia książkę w koszyku', async ({ page }) => {
    // koszyk z książką „Trzy klucze”
    await page.getByRole('listitem').filter({ hasText: 'Trzy klucze' }).getByRole('button', { name: 'Dodaj do koszyka' }).click();
    await page.goto('/koszyk.html');

    // 1. przed kliknięciem: sprawdź treść pytania i naciśnij „Anuluj”
    page.once('dialog', async (dialog) => {
      expect(dialog.message()).toContain('Trzy klucze');
      await dialog.dismiss();
    });

    // usuń książkę
    await page.getByRole('button', { name: 'Usuń' }).click();

    // książka zostaje w koszyku
    await expect(page.getByRole('cell', { name: 'Trzy klucze' })).toBeVisible();
  });

  test('„OK” w potwierdzeniu usuwa książkę z koszyka', async ({ page }) => {
    // koszyk z książką „Trzy klucze”
    await page.getByRole('listitem').filter({ hasText: 'Trzy klucze' }).getByRole('button', { name: 'Dodaj do koszyka' }).click();
    await page.goto('/koszyk.html');

    // 2. przed kliknięciem: naciśnij „OK”
    page.once('dialog', (dialog) => dialog.accept());

    // usuń książkę
    await page.getByRole('button', { name: 'Usuń' }).click();

    // koszyk jest pusty
    await expect(page.getByText('Koszyk jest pusty.')).toBeVisible();
  });
});
