import { test, expect } from '@playwright/test';

// Strona główna Wyprawy. (Kurs: lekcja 2.2 Pierwszy test i tryb UI)
test('strona główna ma tytuł Wyprawa', async ({ page }) => {
    // 1. Otwórz stronę główną
    await page.goto('/', {timeout: 10000});
    // 2. Sprawdź tytuł strony
    await expect(page).toHaveTitle(/Wyprawa/, {timeout: 10000});
});