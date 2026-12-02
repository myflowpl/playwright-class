# Playwright: projekt szkoleniowy

Projekt do szkolenia „Automatyzacja testów funkcjonalnych aplikacji internetowych z użyciem Playwright”. Zawiera:

* **Księgarnię** (`app/`) - sklep internetowy, który testujemy: katalog, koszyk, zamówienie z płatnością, konto i panel administratora,
* **projekt testów** - konfiguracja Playwright i katalog `tests/`, w którym piszesz testy,
* **Kontrolę lotu** (`scripts/check.mjs`) - sprawdza, czy Twoje testy wykrywają celowo wprowadzone usterki.

Materiały: https://get.myflow.pl/playwright/js/class/

## Start

Wymagany Node.js 22 lub nowszy (zalecany 24 LTS).

```bash
git clone https://github.com/myflowpl/playwright-class.git
cd playwright-class
npm install
npx playwright install chromium
npm run app
```

Księgarnia działa pod adresem http://localhost:3000. Testy uruchamiasz w drugim terminalu: `npx playwright test`.

Bez Gita: pobierz paczkę ZIP (na GitHubie **Code → Download ZIP**), rozpakuj i wykonaj te same komendy od `npm install`.

## Dane testowe

| Co | Wartość |
|---|---|
| Klient | `klient@ksiegarnia.example` / `klient123` |
| Administrator | `admin@ksiegarnia.example` / `admin123` |
| Karta testowa | `4242 4242 4242 4242` |
| Kod rabatowy | `CZYTAM10` (-10%) |

Dane trzyma serwer w pamięci: restart aplikacji albo `POST /api/reset` przywraca stan startowy. Koszyk jest w przeglądarce (`localStorage`), więc każdy test zaczyna z pustym koszykiem.

## Dla prowadzącego

* `PORT` - port aplikacji (domyślnie 3000), `DELAY` - opóźnienie listy książek w ms (domyślnie 500).
* Usterki do Kontroli lotu: `BUGS=suma,filtr npm run app` albo `POST /api/bugs` z `{ "bugs": ["suma"] }`. Lista i opisy: `scripts/bugs.mjs`.
* Kontrola lotu: `npm run check:p1` ... - uruchamia testy uczestnika na aplikacji bez usterek i z usterkami lekcji (aplikacja musi działać).
