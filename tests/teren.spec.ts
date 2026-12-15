// Teren: praca zalogowanej ekipy. Sesja z pliku zapisanego przez projekt `setup`.
// (Kurs: lekcja 4.3 Logowanie i uprawnienia przeglądarki; 4.6 Pliki: zdjęcie i import CSV)
import { test, expect } from '../fixtures';
import { SESJA } from '../konta';

test.use({ storageState: SESJA.ekipa });

/** Nazwa niepowtarzalna: testy działają równolegle na danych serwera, które zostają między uruchomieniami (npm start). */
const unikalna = (nazwa: string) => `${nazwa} ${test.info().testId.slice(0, 4)}-${Date.now().toString(36)}`;

test('ekipa widzi znaleziska', { tag: '@smoke' }, async ({ teren }) => {
    // 1. Otwórz Teren i sprawdź, że na liście jest „Grot strzały”
    await teren.otworz();

    await expect(teren.wiersz('Grot strzały')).toBeVisible();
});

test('ekipa nie ma dostępu do pracowni', async ({ pracownia }) => {
    // 1. Otwórz Pracownię i sprawdź komunikat o braku dostępu i brak raportu
    await pracownia.otworz();

    await expect(pracownia.brakDostepu).toBeVisible();
    await expect(pracownia.linkRaport).not.toBeVisible();
});

test.describe('z lokalizacją z przeglądarki', () => {

    // uprawnienie i współrzędne ustawia Playwright: przeglądarka nie pyta, a „Użyj mojej lokalizacji” dostaje Biskupin
    test.use({ 
        permissions: ['geolocation'], 
        geolocation: { latitude: 52.7853, longitude: 17.7353 } 
    });

    test('nowe znalezisko bierze lokalizację z przeglądarki', async ({ teren }) => {
        // 1. Wypełnij nowe znalezisko z lokalizacją z przeglądarki i sprawdź współrzędne Biskupina
        await teren.otworz();

        const nazwa = unikalna('Moneta');

        await teren.wypelnij({
            nazwa,
            stanowisko: 'Biskupin (Polska)',
            lokalizacja: true,
        });

        // 2. Zapisz i sprawdź współrzędne w wierszu znaleziska
        await teren.zapisz();

        await expect(teren.wiersz(nazwa)).toContainText('52.7853, 17.7353')
    });
});
