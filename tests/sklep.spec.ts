import { expect, test } from '../fixtures';
import { czyListaReplik, Replika } from '../api';

test('fundator kupiuje złotą maskę', async ({ sklep, replika, naglowek }) => {

    // otworz sklep
    await sklep.otworz()

    // wyszukaj maske
    await sklep.szukaj('maska');

    // sprawdz czy znaleziono 1 element
    await expect(sklep.licznikWynikow).toHaveText('Znaleziono: 1');

    // otworz replike zlotej maski
    await sklep.otworzReplike('Złota maska');

    // czy strona jest na replice i ma tytul repliki
    await expect(replika.tytul).toHaveText('Złota maska')

    // dodaj replike do koszyka i sprawdz licznik w ngalowku
    await replika.dodajDoKoszyka();
    await expect(naglowek.licznikKoszyka).toHaveText('1');
});

test('filtr Ameryka pokazuje 3 repliki', async ({ sklep }) => {

    // otworz sklep i wybierz ameryke
    await sklep.otworz();
    await sklep.filtruj('Ameryka');

    // sprawdz czlinczik wynikow i liczbe kart
    await expect(sklep.licznikWynikow).toHaveText('Znaleziono: 3')
    await expect(sklep.karty).toHaveCount(3)
});


test('Enter w wyszukiwarce szuka bez klikania', async ({ sklep }) => {
    // 1. Otwórz sklep, wpisz „dzban” i naciśnij Enter
    await sklep.otworz();
    await sklep.szukajEnterem('dzban');

    // 2. Sprawdź, że jest 1 wynik
    await expect(sklep.licznikWynikow).toHaveText('Znaleziono: 1');
});

test.describe('Sklep, gdy API odpowiada inaczej', () => {
    const LISTA_REPLIK = /\/api\/repliki\?/;

    test('pusta lista z API pokazuje komunikat', async ({ sklep, page }) => {
        // 1. Podstaw pustą listę zamiast odpowiedzi API
        const emptyResponse = {
            json: { liczba: 0, repliki: [] }
        }
        await page.route(LISTA_REPLIK, (route) => route.fulfill(emptyResponse))

        // 2. Otwórz sklep i sprawdź licznik oraz komunikat o braku wyników
        await sklep.otworz();

        await expect(sklep.licznikWynikow).toHaveText('Znaleziono: 0')
        await expect(sklep.brakWynikow).toBeVisible()
    });

    test('błąd serwera pokazuje komunikat', async ({ sklep, page }) => {
        // 1. Podstaw odpowiedź z błędem 500
        const emptyResponse = {
            status: 500,
            json: { blad: 'Błąd serwera' }
        }
        await page.route(LISTA_REPLIK, (route) => route.fulfill(emptyResponse))

        // 2. Otwórz sklep i sprawdź komunikat o błędzie
        await sklep.otworz();

        await expect(sklep.bladPobierania).toHaveText('Nie udało się pobrać replik. Spróbuj ponownie.')
    });

    test('zmieniona odpowiedź: promozja na złota maskę', async ({ sklep, page }) => {

        // type Replika = {slug: string, cena: number};

        // 1. pusc request, zmien response
        await page.route(LISTA_REPLIK, async (route) => {
            const odpowiedz = await route.fetch(); // oryginalny request i odpowiedz
            const dane = await odpowiedz.json();

            dane.repliki = dane.repliki.map((r: Replika) => (r.slug === 'maska' ? { ...r, cena: 1 } : r));

            await route.fulfill({ response: odpowiedz, json: dane })
        })

        // 2. Otwórz sklep i sprawdź cene
        await sklep.otworz();

        await expect(sklep.cena('Złota maska')).toHaveText('1,00 zł')
    });

    test('najtansza replika z API jest do znalezienia w sklepie', async ({ sklep, request }) => {

        // pobierz liste replik z API
        const odpoiwedz = await request.get('/api/repliki');

        expect(odpoiwedz.ok()).toBe(true);

        const dane: unknown = await odpoiwedz.json();

        if (!czyListaReplik(dane)) throw new Error('API zwrocilo dane w nieoczekiwanym ksztalcie');

        // wibierz najtansza replike
        const sortFn = (a: Replika, b: Replika) => a.cena - b.cena;

        const najtansza = dane.repliki.toSorted(sortFn)[0];

        // wyszukaj ja na sklepie
        await sklep.otworz();
        await sklep.szukaj(najtansza.nazwa);

        await expect(sklep.licznikWynikow).toHaveText('Znaleziono: 1');
    });
});

// (Kurs: lekcja 5.4 Asercje wizualne) Wzorzec powstaje przy pierwszym uruchomieniu (--update-snapshots) w tests/sklep.spec.ts-snapshots/.
test('karta repliki wygląda jak wzorzec', { tag: '@wizualne' }, async ({ replika }) => {
    // 1. Otwórz kartę złotej maski i porównaj ją ze wzorcem
    await replika.otworz('maska');

    await expect(replika.karta).toHaveScreenshot('karta-zlotej-maski.png');
});