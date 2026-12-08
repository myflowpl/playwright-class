// Usterki Księgarni do Kontroli lotu: nazwa -> co się psuje. Włącza je serwer (zmienna BUGS albo POST /api/bugs).
export const BUGS = {
  licznik: 'licznik koszyka w nagłówku nie rośnie po dodaniu książki',
  filtr: 'filtr kategorii nic nie zmienia',
  szukaj: 'wyszukiwarka rozróżnia wielkość liter',
  suma: 'suma koszyka nie uwzględnia ilości',
  walidacja: 'formularz zamówienia przyjmuje błędny kod pocztowy',
  usun: '„Anuluj” w oknie potwierdzenia i tak usuwa pozycję z koszyka',
  platnosc: 'płatność w ramce nigdy się nie potwierdza',
  rabat: 'kod rabatowy nie obniża sumy',
  faktura: 'pobrana faktura jest pusta',
  import: 'import CSV gubi ostatni wiersz',
  sesja: 'strona konta wpuszcza niezalogowanego',
  api: 'pusta lista książek pokazuje błąd zamiast komunikatu „brak książek”',
  wyglad: 'przycisk „Dodaj do koszyka” ma inny kolor, zmienia się tylko wygląd',
};
