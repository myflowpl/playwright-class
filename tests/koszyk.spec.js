import { test, expect } from '@playwright/test';

test('', async ({page}) => {

    await page.goto('/');

    await page.locator('li:nth-child(7) > .book > button').click();
    await page.locator('li:nth-child(10) > .book > button').click();

    await page.goto('/koszyk.html');

    await expect(page.getByRole('heading', {name: 'Koszyk'})).toBeVisible();
    await expect(page.getByRole('button', {name: 'Usuń'})).toHaveCount(2);

});