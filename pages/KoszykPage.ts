import { Locator, Page } from "@playwright/test";

export class KoszykPage {

    readonly pozycje: Locator;
    readonly nazwy: Locator;
    readonly suma: Locator;

    constructor(readonly page: Page) {

        const lista = page.getByRole('list', {name: 'Pozycje w koszyku'});

        this.pozycje = lista.getByRole('listitem');
        this.nazwy = lista.getByRole('heading');

        this.suma = page.getByTestId('cart-total');
    }

    async otworz() {
        await this.page.goto('/koszyk');
    }

    pozycja(nazwa: string) {
        return this.pozycje.filter({ has: this.page.getByRole('heading', {name: nazwa})})
    }

    async ustawIlosc(nazwa: string, ilosc: number) {
        await this.pozycja(nazwa).getByRole('spinbutton', {name: 'Ilość'}).fill(String(ilosc))
    }
}