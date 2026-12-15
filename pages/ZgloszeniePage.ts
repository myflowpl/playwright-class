import { Locator, Page } from "@playwright/test";

export enum Rola {
    Archeolog = 'Archeolog',
    Fotograf = 'Fotograf',
    Wolontariusz = 'Wolontariusz',
}

export interface DaneZgloszenia {
    imie: string;
    email: string;
    rola: Rola;
    stanowisko: string;
    dataWyjazdu: string; // RRRR-MM-DD
    zgoda: boolean;
}

export class ZgloszeniePage {
    readonly imie: Locator;
    readonly email: Locator;
    readonly stanowisko: Locator;
    readonly dataWyjazdu: Locator;
    readonly zgoda: Locator;
    readonly przyciskWyslij: Locator;
    readonly potwierdzenie: Locator;
    readonly numer: Locator;
    readonly tresc: Locator;

    constructor(readonly page: Page) {
        this.imie = page.getByRole('textbox', { name: 'Imię i nazwisko' });
        this.email = page.getByRole('textbox', { name: 'E-mail' });
        this.stanowisko = page.getByRole('combobox', { name: 'Stanowisko' });
        this.dataWyjazdu = page.getByLabel('Data wyjazdu');
        this.zgoda = page.getByRole('checkbox', { name: 'Akceptuję regulamin wyprawy' });
        this.przyciskWyslij = page.getByRole('button', { name: 'Wyślij zgłoszenie' });
        this.potwierdzenie = page.getByRole('heading', { name: 'Zgłoszenie przyjęte' });
        this.numer = page.getByTestId('application-number');
        this.tresc = page.getByRole('main');
    }
    async otworz() {
        await this.page.goto('/zgloszenie');
    }
    async rola(rola: Rola) {
        await this.page.getByRole('radio', { name: rola }).check()
    }

    async wypelnij(dane: DaneZgloszenia) {
        await this.imie.fill(dane.imie);
        await this.email.fill(dane.email);
        await this.rola(dane.rola);
        await this.stanowisko.selectOption({ label: dane.stanowisko })
        await this.dataWyjazdu.fill(dane.dataWyjazdu);

        if (dane.zgoda) await this.zgoda.check();
    }

    async wyslij() {
        await this.przyciskWyslij.click();
    }

}