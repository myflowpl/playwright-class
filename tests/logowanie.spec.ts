// Logowanie formularzem (bez zapisanej sesji). (Kurs: lekcja 4.3 Logowanie i uprawnienia przeglądarki)
import { test, expect } from '../fixtures';
import { KONTA } from '../konta';

test('poprawne dane logują i pokazują imię w nagłówku', async ({ logowanie, naglowek, teren }) => {
    // 1. Zaloguj się kontem ekipy
    await logowanie.otworz();
    await logowanie.zaloguj(KONTA.ekipa.email, KONTA.ekipa.haslo);

    // 2. Sprawdź imię w nagłówku i stronę Teren
    await expect(naglowek.zalogowany).toHaveText(KONTA.ekipa.imie);
    await expect(teren.tytul).toBeVisible();
});

test('błędne hasło pokazuje komunikat', async ({ logowanie, naglowek }) => {
    // 1. Zaloguj się kontem ekipy ze złym hasłem
    await logowanie.otworz();
    await logowanie.zaloguj(KONTA.ekipa.email, 'zle-haslo');

    // 2. Sprawdź komunikat i to, że nikt nie jest zalogowany
    await expect(naglowek.zalogowany).not.toBeVisible();
    await expect(logowanie.blad).toHaveText('Nieprawidłowy e-mail lub hasło.');
});

test('bez logowania Teren przekierowuje na logowanie', async ({ teren, logowanie, page }) => {
    // 1. Otwórz Teren bez sesji
    await teren.otworz();

    // 2. Sprawdź, że jesteś na stronie logowania
    await expect(page).toHaveURL(/\/logowanie/);
    await expect(logowanie.tytul).toBeVisible();
});
