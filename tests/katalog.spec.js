import { test, expect } from '@playwright/test';

test('strona katalogu sie otwiera', async ({ page }) => { 

    await page.goto('http://localhost:3000');

    await expect(page).toHaveTitle('Księgarnia');
});

test('dodanie ksiazki zwieksza licznik koszyka', async ({page}) => {

    await page.goto('http://localhost:3000');

    // await page.getByRole('article').filter({ hasText: 'Smok z ulicy Lipowej Anna Wiś' }).getByRole('button').click();

    await page.getByRole('button', { name: 'Dodaj do koszyka'}).first().click();

    await expect(page.getByTestId('cart-count')).toHaveText('1');

});