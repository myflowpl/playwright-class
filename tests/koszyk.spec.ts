import { test, expect } from '../fixtures';

test.describe('Koszyk ze złotą maską i dzbanem', () => {

    test.beforeEach(async ({sklep, koszyk}) => {
        // dodaj ze sklepu zlota maske i dzban, otworz koszyk
        await sklep.otworz();
        await sklep.dodajDoKoszyka('Złota maska');
        await sklep.dodajDoKoszyka('Dzban');
        await koszyk.otworz();
    });

    test('@water pokazuje dodane repliki i ich sumę', async ({koszyk, naglowek}) => {
        // sprawdz nazwy pozycji
        await expect(koszyk.nazwy).toHaveText(['Złota maska', 'Dzban']);
        await expect(koszyk.suma).toHaveText('Suma: 338,00 zł');
        await expect(naglowek.licznikKoszyka).toHaveText('2');
    });

    test('suma to ilość razy cena', { tag: '@flaky' }, async ({koszyk, naglowek}) => {

        await test.step('zmień ilość złotej maski na 2', async() => {
            // ustaw ilosc
            await koszyk.ustawIlosc('Złota maska', 2);
        });

        await test.step('sprawdź sumę i licznik w nagłówku', async() => {
            // suma
            await expect(koszyk.suma).toHaveText('Suma: 587,00 zł');
            await expect(naglowek.licznikKoszyka).toHaveText('3')
        });
    });
});

