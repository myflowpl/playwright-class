// Logowanie formularzem (bez zapisanej sesji). (Kurs: lekcja 4.3 Logowanie i uprawnienia przeglądarki)
import { test, expect } from '../fixtures';
import { KONTA } from '../konta';

test('poprawne dane logują i pokazują imię w nagłówku', async ({ logowanie, naglowek, teren }) => {
  // 1. Zaloguj się kontem ekipy

  // 2. Sprawdź imię w nagłówku i stronę Teren
});

test('błędne hasło pokazuje komunikat', async ({ logowanie, naglowek }) => {
  // 1. Zaloguj się kontem ekipy ze złym hasłem

  // 2. Sprawdź komunikat i to, że nikt nie jest zalogowany
});

test('bez logowania Teren przekierowuje na logowanie', async ({ teren, logowanie, page }) => {
  // 1. Otwórz Teren bez sesji

  // 2. Sprawdź, że jesteś na stronie logowania
});
