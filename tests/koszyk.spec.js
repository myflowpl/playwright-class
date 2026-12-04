import { test, expect } from '@playwright/test';
import { wait } from './helpers';

test.describe('Koszyk', () => {

  let user;

  test.beforeEach(async({page}) => {
    await page.request.post('/api/reset');
    await page.goto('/', { waitUntil: 'networkidle'});
  })

  test('koszyk pokazuje dodane książki', async ({ page }) => {

    await page.locator('li:nth-child(7) > .book > button').click();
    await page.locator('li:nth-child(10) > .book > button').click();

    await page.goto('/koszyk.html');

    await expect(page.getByRole('heading', { name: 'Koszyk' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Usuń' })).toHaveCount(2);

    await expect(page.getByRole('cell', { name: 'Trzy klucze' })).toBeVisible();
    await expect(page.getByTestId('cart-total')).toHaveText('71,50 zł');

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
    await ilosc.press('Tab')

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
    await expect(page).toHaveURL(/zamowienie\.html/)

    // 2. domyślna dostawa jest zaznaczona
    await expect(page.getByRole('radio', { name: 'Kurier (15,00 zł)' })).toBeChecked()

    // wroc do koszyka
    await page.goBack();
    await expect(page).toHaveURL(/koszyk\.html/);
    await expect(page.getByRole('heading', { name: 'Koszyk' })).toBeVisible();

    await wait(page);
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
    // koszyk z książką „Trzy klucze”
    await page.getByRole('listitem').filter({ hasText: 'Trzy klucze' }).getByRole('button', { name: 'Dodaj do koszyka' }).click();
    await page.goto('/koszyk.html');

    // 1. wpisz kod CZYTAM10 i zastosuj
    await page.getByRole('textbox', { name: 'Kod rabatowy' }).fill('CZYTAM10');
    await page.getByRole('button', { name: 'Zastosuj' }).click();

    // 2. trzy sprawdzenia, które nie przerywają testu
    await expect.soft(page.getByText('Rabat 10% naliczony.')).toBeVisible();
    await expect.soft(page.getByTestId('cart-total')).toHaveText('34,65 zł');
    await expect.soft(page.getByTestId('cart-count')).toHaveText('1');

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
    page.once('dialog', (dialog) => dialog.accept())

    // usuń książkę
    await page.getByRole('button', { name: 'Usuń' }).click();

    // koszyk jest pusty
    await expect(page.getByText('Koszyk jest pusty.')).toBeVisible();
  });
});