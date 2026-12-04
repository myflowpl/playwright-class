import { test, expect } from '@playwright/test';

test('ilosc ustwiona strzalkami trafia do koszyka', async ({page}) => {

    await page.goto('/produkt.html?id=7');

    await page.getByLabel('Ilość').press('ArrowUp');
    await page.getByLabel('Ilość').press('ArrowUp');

    await expect(page.getByLabel('Ilość')).toHaveValue('3');

    await page.getByRole('button', {name: 'Dodaj do koszyka'}).click();

    await expect( page.getByTestId('cart-count') ).toHaveText('3')

})
