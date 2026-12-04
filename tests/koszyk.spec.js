import { test, expect } from '@playwright/test';

test('koszyk pokazuje dodane książki', async ({page}) => {

    await page.goto('/');

    await page.locator('li:nth-child(7) > .book > button').click();
    await page.locator('li:nth-child(10) > .book > button').click();

    await page.goto('/koszyk.html');

    await expect(page.getByRole('heading', {name: 'Koszyk'})).toBeVisible();
    await expect(page.getByRole('button', {name: 'Usuń'})).toHaveCount(2);

    await expect(page.getByRole('cell', { name: 'Trzy klucze' })).toBeVisible();
    await expect(page.getByTestId('cart-total')).toHaveText('71,50 zł');

});

test('zmiana ilości przelicza sumę', async ({ page }) => {
  // koszyk z książką „Trzy klucze”
  await page.goto('/', { waitUntil: 'domcontentloaded' });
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
