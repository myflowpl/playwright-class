# Playwright: projekt szkoleniowy (Wyprawa)

Projekt do szkolenia „Automatyzacja testów funkcjonalnych aplikacji internetowych z użyciem Playwright/TypeScript”. Zawiera:

* **Wyprawę** (`app/`) - aplikację, którą testujemy: lista pakowania i sklep z replikami znalezisk (kolejne części dojdą przed szkoleniem),
* **projekt testów** - `playwright.config.ts` i katalog `tests/`, w którym piszesz testy (na start jest w nim tylko test instalki).

## Start

Wymagany Node.js 22 lub nowszy (zalecany 24 LTS).

```bash
git clone https://github.com/myflowpl/playwright-class.git
cd playwright-class
npm install
npx playwright install chromium
npx playwright test
```

Bez Gita: pobierz paczkę ZIP (na GitHubie **Code → Download ZIP**), rozpakuj i wykonaj te same komendy od `npm install`.

Ostatnia komenda uruchamia test instalki (sprawdza przeglądarkę i internet). Wyprawę uruchamiasz osobno: `npm run app`, a potem http://localhost:3000 w przeglądarce.

## Komendy

| Komenda | Co robi |
|---|---|
| `npm run app` | uruchamia Wyprawę (port `PORT`, domyślnie 3000) |
| `npm test` | wszystkie testy |
| `npm run test:ui` | tryb UI |
| `npm run report` | raport HTML ostatniego uruchomienia |

## Szkolenie Playwright + JavaScript (Księgarnia)

Projekt z wcześniejszych edycji (aplikacja Księgarnia) jest na gałęzi **`ksiegarnia`**: `git clone -b ksiegarnia https://github.com/myflowpl/playwright-class.git`.
