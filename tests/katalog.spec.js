import { test, expect } from '@playwright/test';

test('strona katalogu sie otwiera', async ({ page }) => { 

    await page.goto('http://localhost:3000');

    await expect(page).toHaveTitle('Księgarnia');
});