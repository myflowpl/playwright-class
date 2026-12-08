// Usterki do Kontroli lotu: każda psuje jedną rzecz i ma opis jednym zdaniem.
// Lekcja to miejsce, w którym test uczestnika ma ją złapać (mapa: spec/products/playwright/wyprawa.md w repo myflow).
export const USTERKI = {
  tytul: { lekcja: 'P1', opis: 'Strona główna ma roboczy tytuł „Strona startowa” zamiast „Wyprawa”.' },
  szukaj: { lekcja: 'P2', opis: 'Wyszukiwarka w sklepie ignoruje wpisaną frazę i pokazuje wszystkie repliki.' },
  licznik: { lekcja: 'P2', opis: 'Licznik koszyka w nagłówku nie rośnie po dodaniu repliki.' },
  filtr: { lekcja: 'O1', opis: 'Filtr „Kontynent” w sklepie nic nie filtruje.' },
};
