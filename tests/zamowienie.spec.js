import { test, expect } from '@playwright/test';

test('bledny kod pocztowy blokuje zamowienie', async({page}) => {

    await page.goto('/');

    await page.getByRole('button', {name: 'Dodaj do koszyka'}).first().click();

    await page.goto('/zamowienie.html');

    await page.getByRole('textbox', { name: 'Imię i nazwisko' }).fill('Ola Klient');

    await page.getByLabel('E-mail').fill('klient@ksiegarnia.example');

    await page.getByLabel('Ulica i numer').fill('Książkowa 1');

    await page.getByLabel('Kod pocztowy').fill('20333');

    await page.getByLabel('Miasto').fill('Kraków');

    await page.getByText('Paczkomat (10,00 zł)').check();
    await page.getByLabel('Akceptuję regulamin').check();

    await page.getByRole('button', {name: 'Zamawiam'}).click();

    await expect(page.getByText('Kod pocztowy ma format 00-000.')).toBeVisible();
    await expect(page.getByText('Zaakceptuj regulamin.')).toBeHidden();

});