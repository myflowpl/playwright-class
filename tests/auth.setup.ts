// Logowanie raz, przed testami: projekt `setup` zapisuje sesję każdej roli do pliku (storageState),
// a testy Terenu i Pracowni zaczynają już zalogowane. (Kurs: lekcja 4.3 Logowanie i uprawnienia przeglądarki)
import { test as setup, expect } from '../fixtures';
import { KONTA, SESJA } from '../konta';

for (const rola of ['ekipa', 'kierowniczka'] as const) {
  setup(`zaloguj: ${rola}`, async ({ logowanie, naglowek, page }) => {
    // 1. Zaloguj się kontem roli i sprawdź imię w nagłówku
    await logowanie.otworz();
    await logowanie.zaloguj(KONTA[rola].email, KONTA[rola].haslo);
    
    await expect(naglowek.zalogowany).toHaveText(KONTA[rola].imie);

    // 2. Zapisz sesję (ciasteczka i localStorage) do pliku roli
    await page.context().storageState({ path: SESJA[rola] });
  });
}
