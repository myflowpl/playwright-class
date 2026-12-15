import { test, expect } from '../fixtures';

test('pusty koszyk pokazuje komunikat', async ({ koszyk, naglowek }) => {
    // otworz koszyk
    await koszyk.otworz();

    // sprawdz komunikat
    await expect(koszyk.komunikatPusty).toBeVisible();
    await expect(koszyk.pozycje).toHaveCount(0);
    await expect(naglowek.licznikKoszyka).toHaveText('0');
});

test.describe('Koszyk ze złotą maską i dzbanem', () => {

    test.beforeEach(async ({ sklep, koszyk }) => {
        // dodaj ze sklepu zlota maske i dzban, otworz koszyk
        await sklep.otworz();
        await sklep.dodajDoKoszyka('Złota maska');
        await sklep.dodajDoKoszyka('Dzban');
        await koszyk.otworz();
    });

    test('@water pokazuje dodane repliki i ich sumę', async ({ koszyk, naglowek }) => {
        // sprawdz nazwy pozycji
        await expect(koszyk.nazwy).toHaveText(['Złota maska', 'Dzban']);
        await expect(koszyk.suma).toHaveText('Suma: 338,00 zł');
        await expect(naglowek.licznikKoszyka).toHaveText('2');
    });

    test('suma to ilość razy cena', { tag: '@flaky' }, async ({ koszyk, naglowek }) => {

        await test.step('zmień ilość złotej maski na 2', async () => {
            // ustaw ilosc
            await koszyk.ustawIlosc('Złota maska', 2);
        });

        await test.step('sprawdź sumę i licznik w nagłówku', async () => {
            // suma
            await expect(koszyk.suma).toHaveText('Suma: 587,00 zł');
            await expect(naglowek.licznikKoszyka).toHaveText('3')
        });
    });

    test('kod rabatowy obniża sumę o 10%', async ({ koszyk }) => {
        // 1. Zastosuj kod ODKRYWCA10
        await koszyk.zastosujKod('ODKRYWCA10');
        // 2. Sprawdź wiersz rabatu i sumę po rabacie
        await expect(koszyk.rabat).toHaveText('Rabat ODKRYWCA10 (10%): −33,80 zł');
        await expect(koszyk.suma).toHaveText('Suma: 304,20 zł');

    });

    test('nieznany kod rabatowy nie zmienia sumy', async ({ koszyk }) => {
        // 1. Zastosuj nieznany
        await koszyk.zastosujKod('SKARB');

        // 2. Sprawdź wiersz rabatu i sumę po rabacie
        await expect.soft(koszyk.bladKodu).toHaveText('Nieznany kod rabatowy: SKARB');
        await expect.soft(koszyk.rabat).not.toBeVisible();
        await expect.soft(koszyk.suma).toHaveText('Suma: 338,00 zł');

    });

    test('strzalka w gore w polu ilosc zwieksza sume', async ({ koszyk }) => {
        // 1. Zastosuj nieznany
        await koszyk.zwiekszIloscStrzalka('Dzban');

        // 2. Sprawdź wiersz rabatu i sumę po rabacie
        await expect(koszyk.suma).toHaveText('Suma: 427,00 zł');

    });
});

