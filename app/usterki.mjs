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
  sesja: { lekcja: '4.3', opis: 'Teren wpuszcza niezalogowanego: nie przekierowuje na logowanie, a API oddaje znaleziska bez sesji.' },
  lokalizacja: { lekcja: '4.3', opis: 'Lokalizacja z przeglądarki ma zamienioną szerokość z długością geograficzną.' },
  bank: { lekcja: '4.4', opis: 'Anulowana płatność w banku też kończy się podziękowaniem za wpłatę.' },
  usun: { lekcja: '4.4', opis: 'Usunięcie z koszyka nie czeka na potwierdzenie: pozycja znika także po „Anuluj”.' },
  api: { lekcja: '4.5', opis: 'Sklep przy pustej odpowiedzi API nie pokazuje komunikatu „Brak replik…”.' },
  import: { lekcja: '4.6', opis: 'Import CSV pomija pierwsze znalezisko z pliku.' },
  raport: { lekcja: '4.6', opis: 'Raport CSV z pracowni nie ma wiersza nagłówka.' },
  wyscig: { lekcja: '5.1', opis: 'Dwie repliki dodane szybko po sobie: koszyk zapisuje z opóźnieniem i gubi pierwszą.' },
  mobile: { lekcja: '5.2', opis: 'Przycisk „Menu” na wąskim ekranie nie otwiera menu.' },
  wyglad: { lekcja: '5.4', opis: 'Cena na karcie repliki ma inny kolor i rozmiar (tekst bez zmian).' },
};
