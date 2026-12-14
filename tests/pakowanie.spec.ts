// Lista pakowania. (Kurs: lekcja 2.3 Lokator, akcja, asercja; lokatory jeszcze w teście, bez Page Objectów)
import { test, expect } from '@playwright/test';

test('dodana rzecz trafia na listę i liczy się jako spakowana', async ({ page }) => {
  // 1. Otwórz listę pakowania
  await page.goto('/pakowanie')

  // 2. Dodaj do listy „Kielnia”
  await page.getByRole('textbox', { name: 'Rzecz' }).fill('kielnia');
  await page.getByRole('button', { name: 'Dodaj' }).click();

  // 3. Sprawdź, że na liście są teraz 4 rzeczy
  await expect(page.getByRole('listitem')).toHaveCount(4)

  // 4. Odhacz „Kielnia” i sprawdź licznik: skutek akcji, a nie samo to, że rzecz jest na liście
  await page.getByRole('checkbox', {name: 'kielnia'}).check();

  await expect(page.getByTestId('packed-count')).toHaveText('Spakowano 1 z 5')
});
