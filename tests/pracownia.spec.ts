// Pracownia: tylko kierowniczka. (Kurs: lekcja 4.3 Logowanie i uprawnienia przeglądarki; 4.6 Pliki: download)
import { test, expect } from '../fixtures';
import { SESJA } from '../konta';

test.use({ storageState: SESJA.kierowniczka });

test('kierowniczka widzi pracownię', async ({ pracownia }) => {
  // 1. Otwórz Pracownię i sprawdź jej tytuł
  await pracownia.otworz();
  await expect(pracownia.tytul).toBeVisible();
});
