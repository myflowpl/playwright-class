// Usterki do Kontroli lotu: każda psuje jedną rzecz i ma opis jednym zdaniem.
// „lekcja” to numer lekcji (moduł.lekcja), w której test uczestnika ma ją złapać; spis lekcji: spec/products/playwright/wyprawa.md w repo myflow.
export const USTERKI = {
  tytul: { lekcja: '2.2', opis: 'Strona główna ma roboczy tytuł „Strona startowa” zamiast „Wyprawa”.' },
  pakowanie: { lekcja: '2.3', opis: 'Licznik „Spakowano” nie widzi rzeczy dodanych do listy pakowania.' },
  szukaj: { lekcja: '3.1', opis: 'Wyszukiwarka w sklepie ignoruje wpisaną frazę i pokazuje wszystkie repliki.' },
  licznik: { lekcja: '3.1', opis: 'Licznik koszyka w nagłówku nie rośnie po dodaniu repliki.' },
  filtr: { lekcja: '3.1', opis: 'Filtr „Kontynent” w sklepie nic nie filtruje.' },
  suma: { lekcja: '4.1', opis: 'Suma koszyka pomija ilość: każda pozycja liczona raz.' },
  rabat: { lekcja: '4.1', opis: 'Kod rabatowy jest przyjęty, ale suma się nie zmienia.' },
  walidacja: { lekcja: '4.2', opis: 'Formularz zgłoszenia przyjmuje e-mail bez znaku @: sprawdza tylko, czy pole nie jest puste.' },
  usun: { lekcja: '4.4', opis: 'Usunięcie z koszyka nie czeka na potwierdzenie: pozycja znika także po „Anuluj”.' },
};
