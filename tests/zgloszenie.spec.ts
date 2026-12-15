// Zgłoszenie na wyprawę. (Kurs: lekcja 4.2 Formularze i klawiatura: pola, radio, lista, data, zgoda, walidacja z tabeli przypadków)
import { test, expect } from '../fixtures';
import { Rola, type DaneZgloszenia } from '../pages/ZgloszeniePage';

const POPRAWNE: DaneZgloszenia = {
    imie: 'Anna Nowak',
    email: 'anna@example.com',
    rola: Rola.Fotograf,
    stanowisko: 'Biskupin (Polska)',
    dataWyjazdu: '2099-06-01',
    zgoda: true,
};

test.describe('Zgłoszenie na wyprawę', () => {

    test.beforeEach(async ({ zgloszenie }) => {
        // 1. Otwórz formularz zgłoszenia
        await zgloszenie.otworz();
    });

    test('poprawne zgłoszenie dostaje numer', { tag: '@smoke' }, async ({ zgloszenie }) => {
        // 1. Wypełnij formularz poprawnymi danymi i wyślij
        await zgloszenie.wypelnij(POPRAWNE);
        await zgloszenie.wyslij();

        // 2. Sprawdź potwierdzenie i numer w postaci ZG-1234
        await expect(zgloszenie.potwierdzenie).toBeVisible();
        await expect(zgloszenie.numer).toHaveText(/ZG-\d{4}$/)
    });

    test('bez zgody na regulamin zgloszenie nie przechodzi', { tag: '@smoke' }, async ({ zgloszenie }) => {
        await zgloszenie.wypelnij({ ...POPRAWNE, zgoda: false });
        await zgloszenie.wyslij();

        // 2. Sprawdź potwierdzenie i numer
        await expect(zgloszenie.potwierdzenie).not.toBeVisible();
        await expect(zgloszenie.zgoda).toHaveAccessibleDescription('Zgoda na regulamin jest wymagana.');
    });

    test('data wyjazdu w przeszlosci poikazuje blad', { tag: '@smoke' }, async ({ zgloszenie }) => {
        await zgloszenie.wypelnij({ ...POPRAWNE, dataWyjazdu: '2020-01-01' });
        await zgloszenie.wyslij();

        // 2. Sprawdź potwierdzenie i numer
        await expect(zgloszenie.potwierdzenie).not.toBeVisible();
        await expect(zgloszenie.dataWyjazdu).toHaveAccessibleDescription('Data wyjazdu musi być w przyszłości.');
    });

    // Jeden test, wiele danych: każdy przypadek to osobny test w raporcie
    const ZLE_ADRESY = [
        { email: '', blad: 'Podaj adres e-mail.' },
        { email: 'anna.example.com', blad: 'Podaj poprawny adres e-mail.' },
        { email: 'anna@', blad: 'Podaj poprawny adres e-mail.' },
    ];

    for (const { email, blad } of ZLE_ADRESY) {
        test(`e-mail „${email}” pokazuje błąd`, async ({ zgloszenie }) => {
            // 1. Wypełnij formularz z adresem z tabeli i wyślij
            await zgloszenie.wypelnij({ ...POPRAWNE, email });
            await zgloszenie.wyslij();

            // 2. Sprawdź opis błędu przy e-mailu i brak potwierdzenia
            await expect(zgloszenie.email).toHaveAccessibleDescription(blad);
            await expect(zgloszenie.potwierdzenie).not.toBeVisible();

        });
    }

    test('formularz da się wysłać klawiaturą', async ({ zgloszenie }) => {
        // 1. Wypełnij formularz bez zgody i zaznacz zgodę spacją
        await zgloszenie.wypelnij({ ...POPRAWNE, zgoda: false });


        await zgloszenie.zgoda.press('Space');
        await expect(zgloszenie.zgoda).toBeChecked();

        // 2. Wyślij formularz Enterem w polu e-mail i sprawdź potwierdzenie
        await zgloszenie.email.press('Enter');
        await expect(zgloszenie.potwierdzenie).toBeVisible();
    });

    test('potwierdzenie wygląda jak wzorzec', { tag: '@wizualne' }, async ({ zgloszenie }) => {
        // 1. Wyślij poprawne zgłoszenie
        await zgloszenie.wypelnij(POPRAWNE);
        await zgloszenie.wyslij();

        // 2. Porównaj stronę ze wzorcem, z maską na numerze
        await expect(zgloszenie.tresc).toHaveScreenshot('potwierdzenie.png', { mask: [zgloszenie.numer] });
    });

});
