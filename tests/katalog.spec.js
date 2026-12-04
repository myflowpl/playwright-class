import { test, expect } from '@playwright/test';

test('strona katalogu sie otwiera', { tag: '@smoke'}, async ({ page }) => { 

    await page.goto('/');

    await expect(page).toHaveTitle('Księgarnia');
});

test('dodanie ksiazki zwieksza licznik koszyka', async ({page}) => {

    await page.goto('/');

    // await page.getByRole('article').filter({ hasText: 'Smok z ulicy Lipowej Anna Wiś' }).getByRole('button').click();

    await page.getByRole('button', { name: 'Dodaj do koszyka'}).first().click();

    await expect(page.getByTestId('cart-count')).toHaveText('1');

});

test('katalog ma naglowek i wyszukwiarke', async ({page}) => {

    await page.goto('/');

    await expect(page.getByRole('heading', {name: 'Katalog'})).toBeVisible();

    await expect(page.getByRole('searchbox', {name: 'Szukaj'})).toBeVisible();

    await expect(page.getByRole('button', {name: 'Szukaj'})).toBeVisible();

});

test('wyszukiwarka znajduje ksiazke po fragmencie tytulu', async ({page}) => {

    await page.goto('/');

    await page.getByRole('searchbox', { name: 'Szukaj' }).fill('kot');

    await page.getByRole('button', { name: 'Szukaj' }).click();

    await expect(page.getByTestId('results-count')).toHaveText('Znaleziono: 1');

    await expect(page.getByText('Kot w butach i inne bajki')).toBeVisible();
});

test('filtr kategorii pokazuje tylko kryminały', async ({page}) => {

    await page.goto('/');

    await page.getByLabel('Kategoria').selectOption('Kryminał');

    await expect(page.getByTestId('results-count')).toHaveText('Znaleziono: 5');

    const ksiazka = page.getByRole('listitem').filter({hasText: 'Trzy klucze'});

    await expect(ksiazka.getByText('38,50 zł')).toBeVisible();

});

test('strict', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Dodaj do koszyka' }).nth(2).click();
});

test('sortowanie po cenie zaczyna od najtanszej ksiazki', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Sortuj', { name: 'Dodaj do koszyka' }).selectOption('Cena: od najniższej');

  await expect(page.getByRole('listitem').first()).toContainText('Jeżyk szuka domu');
});

test('wyszukiwanie zatwierdzone klawiszem Enter', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Szukaj').pressSequentially('klucze');
    await page.getByLabel('Szukaj').press('Enter');

    await expect(page.getByTestId('results-count')).toHaveText('Znaleziono: 1');
});

