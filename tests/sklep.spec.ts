import { expect, test } from '../fixtures';
 
test('fundator kupiuje złotą maskę', async ({sklep, replika, naglowek}) => {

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

test('filtr Ameryka pokazuje 3 repliki', async ({sklep}) => {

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