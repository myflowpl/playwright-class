import { Locator, Page } from "@playwright/test";

export type Kontynent = 'Afryka' | 'Ameryka' | 'Azja' | 'Europa';

export class SklepPage {

    readonly poleSzukaj: Locator;
    readonly listaKontynent: Locator;
    readonly przyciskSzukaj: Locator;
    readonly licznikWynikow: Locator;
    readonly karty: Locator;
    readonly brakWynikow: Locator;
    readonly bladPobierania: Locator;

    constructor(readonly page: Page) {

        this.poleSzukaj = page.getByRole('searchbox', { name: 'Szukaj' });
        this.listaKontynent = page.getByRole('combobox', { name: 'Kontynent' });
        this.przyciskSzukaj = page.getByRole('button', { name: 'Szukaj' });
        this.licznikWynikow = page.getByTestId('results-count');
        this.karty = page.getByRole('list', { name: 'Repliki' }).getByRole('listitem');

        this.brakWynikow = page.getByText('Brak replik dla tych warunków.');
        this.bladPobierania = page.getByRole('alert');

    }

    async otworz() {
        await this.page.goto('/sklep');
    }

    async szukaj(fraza: string) {
        await this.poleSzukaj.fill(fraza);
        await this.przyciskSzukaj.click();
    }

    async filtruj(kontynent: Kontynent) {
        // zaznacz kontynent na selekcie
        await this.listaKontynent.selectOption(kontynent)

        // kliknij szukaj
        await this.przyciskSzukaj.click();
    }

    async dodajDoKoszyka(nazwa: string) {
        await this.karty
            .filter({ has: this.page.getByRole('link', { name: nazwa }) })
            .getByRole('button', { name: 'Do koszyka' })
            .click();
    }

    async otworzReplike(nazwa: string) {
        await this.page.getByRole('link', { name: nazwa }).click();
    }

    async szukajEnterem(fraza: string) {
        await this.poleSzukaj.pressSequentially(fraza);
        await this.poleSzukaj.press('Enter');
    }

    cena(nazwa: string) {
        return this.karty.filter({ has: this.page.getByRole('link', { name: nazwa }) }).getByText(/zł$/);
    }
}