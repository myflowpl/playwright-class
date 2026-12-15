import { Locator, Page } from "@playwright/test";

export class KoszykPage {

    readonly pozycje: Locator;
    readonly nazwy: Locator;
    readonly suma: Locator;
    readonly poleKodu: Locator;
    readonly przyciskZastosuj: Locator;
    readonly rabat: Locator;
    readonly bladKodu: Locator;
    readonly komunikatPusty: Locator;

    constructor(readonly page: Page) {

        const lista = page.getByRole('list', { name: 'Pozycje w koszyku' });

        this.pozycje = lista.getByRole('listitem');
        this.nazwy = lista.getByRole('heading');

        this.suma = page.getByTestId('cart-total');
        this.poleKodu = page.getByRole('textbox', { name: 'Kod rabatowy' });
        this.przyciskZastosuj = page.getByRole('button', { name: 'Zastosuj' });
        this.rabat = page.getByTestId('cart-discount');
        this.bladKodu = page.getByRole('alert');
        this.komunikatPusty = page.getByText('Koszyk jest pusty.');
    }

    async otworz() {
        await this.page.goto('/koszyk');
    }

    pozycja(nazwa: string) {
        return this.pozycje.filter({ has: this.page.getByRole('heading', { name: nazwa }) })
    }

    async ustawIlosc(nazwa: string, ilosc: number) {
        await this.pozycja(nazwa).getByRole('spinbutton', { name: 'Ilość' }).fill(String(ilosc))
    }

    async zastosujKod(kod: string) {
        await this.poleKodu.fill(kod);
        await this.przyciskZastosuj.click();
    }
    async zwiekszIloscStrzalka(nazwa: string) {
        await this.pozycja(nazwa).getByRole('spinbutton', { name: 'Ilość' }).press('ArrowUp');
    }
}